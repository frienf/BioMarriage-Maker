import { randomUUID } from 'node:crypto';
import {
  EngineError,
  inputHash,
  type BirthInput,
  type CalculateRequest,
  type ChartFlag,
  type ChartResult,
  type EngineCapabilities,
  type FeatureId,
  featureIds,
  type KundliBlock,
  type KundliOrchestrator,
  type Result,
  type VedicBundle,
  type VedicEngine
} from '../engine/contract.ts';
import { areDashaPeriodsValid } from '../dasha-validation.ts';

type OrchestratorOptions = {
  now?: () => Date;
  id?: () => string;
  correlationId?: () => string;
};

const GRAHAS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as const;
const CHART_FLAGS: readonly ChartFlag[] = [
  'time-unknown',
  'time-approximate',
  'lagna-sensitive',
  'moon-boundary',
  'graha-sign-ambiguous',
  'pre-1955-local-clock-note'
];
const SAFE_ERROR_MESSAGES: Record<EngineError['code'], string> = {
  INPUT_INVALID: 'Calculation input is invalid.',
  UNSUPPORTED_FEATURE: 'The requested chart feature is unavailable.',
  ENGINE_TIMEOUT: 'The chart calculation took too long.',
  ENGINE_UNAVAILABLE: 'The chart engine is unavailable.',
  ENGINE_BAD_OUTPUT: 'The chart engine returned invalid data.',
  ENGINE_SELF_CHECK_FAILED: 'The chart engine failed its self-check.',
  CIRCUIT_OPEN: 'The chart engine is temporarily unavailable.',
  SNAPSHOT_MISMATCH: 'The submitted chart is out of date.'
};
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isUtcOffsetMinutes(value: unknown): value is number | null {
  return value === null || (isFiniteNumber(value) && value >= -1440 && value <= 1440);
}

function isSign(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 11;
}

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function isIsoTimestamp(value: unknown): value is string {
  return typeof value === 'string' &&
    ISO_TIMESTAMP.test(value) &&
    isCalendarDate(value.slice(0, 10)) &&
    Number.isFinite(Date.parse(value));
}

function isPlacement(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const placement = value as Record<string, unknown>;
  return hasOnlyKeys(placement, ['sign', 'house'], ['degInSign', 'nakshatra', 'pada', 'retrograde']) &&
    isSign(placement.sign) &&
    Number.isInteger(placement.house) && Number(placement.house) >= 1 && Number(placement.house) <= 12 &&
    (placement.degInSign === undefined || (isFiniteNumber(placement.degInSign) && placement.degInSign >= 0 && placement.degInSign < 30)) &&
    (placement.nakshatra === undefined || (Number.isInteger(placement.nakshatra) && Number(placement.nakshatra) >= 0 && Number(placement.nakshatra) <= 26)) &&
    (placement.pada === undefined || (Number.isInteger(placement.pada) && Number(placement.pada) >= 1 && Number(placement.pada) <= 4)) &&
    (placement.retrograde === undefined || placement.retrograde === null || typeof placement.retrograde === 'boolean');
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(value).sort();
  return actual.length === keys.length && actual.every((key, index) => key === [...keys].sort()[index]);
}

function hasOnlyKeys(value: Record<string, unknown>, required: readonly string[], optional: readonly string[] = []): boolean {
  const allowed = new Set([...required, ...optional]);
  return required.every((key) => key in value) && Object.keys(value).every((key) => allowed.has(key));
}

function isPrecision(value: unknown): boolean {
  if (!value || typeof value !== 'object' || !hasOnlyKeys(value as Record<string, unknown>, ['kind'], ['plusMinusMinutes'])) {
    return false;
  }
  const precision = value as Record<string, unknown>;
  if (precision.kind === 'exact' || precision.kind === 'unknown') return !('plusMinusMinutes' in precision);
  return precision.kind === 'approximate' &&
    isFiniteNumber(precision.plusMinusMinutes) &&
    Number(precision.plusMinusMinutes) > 0;
}

function isNormalizedBirth(value: unknown): value is CalculateRequest['birth'] {
  if (!value || typeof value !== 'object') return false;
  const birth = value as Record<string, unknown>;
  if (!hasOnlyKeys(birth, ['localDate', 'localTime', 'utcInstant', 'utcOffsetMinutes', 'latE4', 'lonE4', 'precision'], ['elevationM'])) {
    return false;
  }
  return typeof birth.localDate === 'string' &&
    isCalendarDate(birth.localDate) &&
    (birth.localTime === null || (typeof birth.localTime === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(birth.localTime))) &&
    (birth.utcInstant === null || isIsoTimestamp(birth.utcInstant)) &&
    isUtcOffsetMinutes(birth.utcOffsetMinutes) &&
    Number.isInteger(birth.latE4) &&
    Number.isInteger(birth.lonE4) &&
    (birth.elevationM === undefined || isFiniteNumber(birth.elevationM)) &&
    isPrecision(birth.precision);
}

function isCalculationSettings(value: unknown): value is CalculateRequest['settings'] {
  if (!value || typeof value !== 'object') return false;
  const settings = value as Record<string, unknown>;
  return hasExactKeys(settings, ['ayanamsa', 'houseSystem', 'nodeConvention', 'rulesetVersion', 'topocentric']) &&
    settings.ayanamsa === 'lahiri' &&
    settings.houseSystem === 'whole-sign' &&
    (settings.nodeConvention === 'mean' || settings.nodeConvention === 'true') &&
    settings.topocentric === false &&
    typeof settings.rulesetVersion === 'string' &&
    settings.rulesetVersion.length > 0;
}

function sameSettings(left: CalculateRequest['settings'], right: CalculateRequest['settings']): boolean {
  return left.ayanamsa === right.ayanamsa &&
    left.houseSystem === right.houseSystem &&
    left.nodeConvention === right.nodeConvention &&
    left.topocentric === right.topocentric &&
    left.rulesetVersion === right.rulesetVersion;
}

function isPanchang(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const panchang = value as Record<string, unknown>;
  return hasExactKeys(panchang, ['tithi', 'yoga', 'karana']) &&
    ['tithi', 'yoga', 'karana'].every((key) => Number.isInteger(panchang[key]));
}

function isD9(value: unknown): boolean {
  if (!value || typeof value !== 'object' || !hasExactKeys(value as Record<string, unknown>, ['signs'])) return false;
  const signs = (value as { signs: unknown }).signs;
  if (!signs || typeof signs !== 'object') return false;
  const d9Signs = signs as Record<string, unknown>;
  return hasExactKeys(d9Signs, GRAHAS) && GRAHAS.every((graha) => isSign(d9Signs[graha]));
}

function isDashaMetadata(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const metadata = value as Record<string, unknown>;
  return hasExactKeys(metadata, ['birthInstant', 'referenceInstant', 'system', 'yearLengthDays']) &&
    metadata.system === 'vimshottari' &&
    metadata.yearLengthDays === 365.2425 &&
    isIsoTimestamp(metadata.birthInstant) &&
    isIsoTimestamp(metadata.referenceInstant);
}

function isDivisional(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const charts = value as Record<string, unknown>;
  return Object.keys(charts).every((kind) => featureIds().includes(kind as FeatureId) &&
    kind !== 'd1' && !['moon-details', 'nodes', 'retrograde', 'panchang', 'dasha'].includes(kind) &&
    isD1LikeChart(charts[kind]));
}

function isD1LikeChart(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const chart = value as Record<string, unknown>;
  if (!hasExactKeys(chart, ['lagna', 'grahas']) || !chart.lagna || typeof chart.lagna !== 'object') return false;
  const lagna = chart.lagna as Record<string, unknown>;
  const grahas = chart.grahas as Record<string, unknown>;
  return hasOnlyKeys(lagna, ['sign'], ['degInSign']) &&
    isSign(lagna.sign) &&
    (lagna.degInSign === undefined || (isFiniteNumber(lagna.degInSign) && lagna.degInSign >= 0 && lagna.degInSign < 30)) &&
    Boolean(chart.grahas && typeof chart.grahas === 'object' &&
      hasExactKeys(grahas, GRAHAS) && GRAHAS.every((graha) => isPlacement(grahas[graha])));
}

function isBundle(value: unknown): value is VedicBundle {
  if (!value || typeof value !== 'object') return false;
  const bundle = value as Record<string, unknown>;
  const d1 = bundle.d1;
  if (bundle.schema !== 'kundli.chart.v1' || !isCalculationSettings(bundle.settings) ||
      !d1 || typeof d1 !== 'object' || !Array.isArray(bundle.flags)) {
    return false;
  }
  if (!bundle.flags.every((flag) => CHART_FLAGS.includes(flag as ChartFlag))) return false;
  const chart = d1 as Record<string, unknown>;
  if (!hasExactKeys(chart, ['grahas', 'lagna'])) return false;
  if (chart.lagna !== null && (!chart.lagna || typeof chart.lagna !== 'object')) return false;
  if (chart.lagna) {
    const lagna = chart.lagna as Record<string, unknown>;
    if (!hasOnlyKeys(lagna, ['sign'], ['degInSign']) ||
        !isSign(lagna.sign) ||
        (lagna.degInSign !== undefined && (!isFiniteNumber(lagna.degInSign) || lagna.degInSign < 0 || lagna.degInSign >= 30))) {
      return false;
    }
  }
  if (!chart.grahas || typeof chart.grahas !== 'object') return false;
  const grahas = chart.grahas as Record<string, unknown>;
  if (!hasExactKeys(grahas, GRAHAS) || !GRAHAS.every((graha) => isPlacement(grahas[graha]))) return false;
  if (bundle.d9 !== undefined && !isD9(bundle.d9)) return false;
  if (bundle.divisional !== undefined && !isDivisional(bundle.divisional)) return false;
  if (bundle.dasha !== undefined && (!Array.isArray(bundle.dasha) || !areDashaPeriodsValid(bundle.dasha))) return false;
  if (bundle.dashaMetadata !== undefined && !isDashaMetadata(bundle.dashaMetadata)) return false;
  if (bundle.panchang !== undefined && !isPanchang(bundle.panchang)) return false;
  return true;
}

function isCapabilities(value: unknown): value is EngineCapabilities {
  if (!value || typeof value !== 'object') return false;
  const capabilities = value as Record<string, unknown>;
  if (typeof capabilities.engine !== 'string' || typeof capabilities.version !== 'string' ||
      !Number.isInteger(capabilities.maxConcurrent) || Number(capabilities.maxConcurrent) < 1 ||
      !capabilities.features || typeof capabilities.features !== 'object') return false;
  const features = capabilities.features as Record<string, unknown>;
   const ids = featureIds();
   return hasExactKeys(features, ids) && ids.every((feature) => {
    const capability = features[feature];
    return Boolean(capability && typeof capability === 'object' &&
      hasOnlyKeys(capability as Record<string, unknown>, ['state'], ['reason', 'validatedAgainst']) &&
      ((capability as Record<string, unknown>).state === 'available' || (capability as Record<string, unknown>).state === 'gated'));
  });
}

function isProvenance(value: unknown): value is ChartResult['provenance'] {
  if (!value || typeof value !== 'object') return false;
  const provenance = value as Record<string, unknown>;
  if (!hasExactKeys(provenance, [
    'authority',
    'bundleId',
    'calculatedAt',
    'correlationId',
    'engineVersion',
    'ephemeris',
    'inputHash',
    'settingsApplied',
    'singleAuthority'
  ])) return false;
  const ephemeris = provenance.ephemeris;
  const settingsApplied = provenance.settingsApplied;
  return typeof provenance.authority === 'string' &&
    typeof provenance.engineVersion === 'string' &&
    typeof provenance.bundleId === 'string' &&
    typeof provenance.correlationId === 'string' &&
    /^[a-f0-9]{64}$/.test(String(provenance.inputHash)) &&
      isIsoTimestamp(provenance.calculatedAt) &&
    provenance.singleAuthority === true &&
    Boolean(ephemeris && typeof ephemeris === 'object' &&
      hasExactKeys(ephemeris as Record<string, unknown>, ['source', 'version']) &&
      ['astronomy-engine', 'swiss-ephemeris', 'other'].includes(String((ephemeris as Record<string, unknown>).source)) &&
      typeof (ephemeris as Record<string, unknown>).version === 'string') &&
    Boolean(settingsApplied && typeof settingsApplied === 'object' &&
      hasOnlyKeys(settingsApplied as Record<string, unknown>, ['ayanamsa', 'nodeConvention'], ['ayanamsaDegree']) &&
      (settingsApplied as Record<string, unknown>).ayanamsa === 'lahiri' &&
      ((settingsApplied as Record<string, unknown>).nodeConvention === 'mean' ||
        (settingsApplied as Record<string, unknown>).nodeConvention === 'true') &&
      ((settingsApplied as Record<string, unknown>).ayanamsaDegree === undefined ||
        isFiniteNumber((settingsApplied as Record<string, unknown>).ayanamsaDegree)));
}

function isAvailability(value: unknown): value is ChartResult['availability'] {
  if (!value || typeof value !== 'object') return false;
  const availability = value as Record<string, unknown>;
  const ids = featureIds();
  return hasExactKeys(availability, ids) && ids.every((feature) => {
    const entry = availability[feature];
    if (!entry || typeof entry !== 'object') return false;
    const item = entry as Record<string, unknown>;
    return hasOnlyKeys(item, ['state'], ['reason']) &&
      ['available', 'degraded', 'unavailable', 'gated'].includes(String(item.state)) &&
      (item.reason === undefined || isEngineErrorCode(item.reason));
  });
}

function isChartResult(value: unknown): value is ChartResult {
  if (!isBundle(value)) return false;
  const chart = value as unknown as Record<string, unknown>;
  return hasOnlyKeys(chart, ['schema', 'settings', 'd1', 'flags', 'provenance', 'availability'], ['d9', 'divisional', 'dasha', 'dashaMetadata', 'panchang']) &&
    isProvenance(chart.provenance) &&
    isAvailability(chart.availability) &&
    (chart.dashaMetadata === undefined || isDashaMetadata(chart.dashaMetadata));
}

function isReport(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const report = value as Record<string, unknown>;
  if (!hasOnlyKeys(report, ['computedAt', 'engineVersion'], ['dasha', 'dashaMetadata', 'panchang', 'd9']) ||
      typeof report.computedAt !== 'string' ||
      !isIsoTimestamp(report.computedAt) ||
      typeof report.engineVersion !== 'string') {
    return false;
  }
  if (report.panchang !== undefined && !isPanchang(report.panchang)) return false;
  if (report.d9 !== undefined && !isD9(report.d9)) return false;
  if (report.dashaMetadata !== undefined && !isDashaMetadata(report.dashaMetadata)) return false;
  if (report.dasha !== undefined) {
    if (!Array.isArray(report.dasha)) return false;
    if (!report.dasha.every((period) => {
      if (!period || typeof period !== 'object') return false;
      const item = period as Record<string, unknown>;
      return hasExactKeys(item, ['endUtc', 'level', 'lord', 'startUtc']) &&
        GRAHAS.includes(item.lord as typeof GRAHAS[number]) &&
        Number.isInteger(item.level) && Number(item.level) >= 1 && Number(item.level) <= 3 &&
        isIsoTimestamp(item.startUtc) &&
        isIsoTimestamp(item.endUtc);
    })) return false;
  }
  return true;
}

function isKundliBlock(value: unknown): value is KundliBlock {
  if (!value || typeof value !== 'object') return false;
  const block = value as Record<string, unknown>;
  if (!hasOnlyKeys(block, ['chart', 'style'], ['birth', 'report']) ||
      !isChartResult(block.chart) ||
      (block.style !== 'north' && block.style !== 'south') ||
      (block.birth !== undefined && !isBirthInput(block.birth)) ||
      (block.report !== undefined && !isReport(block.report))) {
    return false;
  }
  return block.chart.provenance.authority === 'user-supplied' || block.birth !== undefined;
}

function isBirthInput(value: unknown): value is BirthInput {
  if (!value || typeof value !== 'object') return false;
  const birth = value as Record<string, unknown>;
  if (!hasExactKeys(birth, ['exact', 'inferred', 'language', 'notice']) ||
      !birth.exact || typeof birth.exact !== 'object' ||
      !birth.inferred || typeof birth.inferred !== 'object' ||
      !birth.notice || typeof birth.notice !== 'object' ||
      !['en', 'hi', 'mr'].includes(String(birth.language))) return false;
  const exact = birth.exact as Record<string, unknown>;
  const inferred = birth.inferred as Record<string, unknown>;
  const notice = birth.notice as Record<string, unknown>;
  const place = exact.place;
  if (!hasExactKeys(exact, ['clockBasis', 'ianaZone', 'localDate', 'localTime', 'place', 'precision']) ||
      typeof exact.ianaZone !== 'string' ||
      (exact.clockBasis !== 'zone-standard' && exact.clockBasis !== 'local-mean-time-declared') ||
      !isCalendarDate(exact.localDate) ||
      (exact.localTime !== null && (typeof exact.localTime !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(exact.localTime))) ||
      !isPrecision(exact.precision) ||
      !place || typeof place !== 'object') return false;
  const placeRecord = place as Record<string, unknown>;
  if (!hasOnlyKeys(placeRecord, ['confirmedByUser', 'label', 'lat', 'lon', 'source'], ['country', 'elevationM']) ||
      typeof placeRecord.label !== 'string' ||
      !isFiniteNumber(placeRecord.lat) || placeRecord.lat < -90 || placeRecord.lat > 90 ||
      !isFiniteNumber(placeRecord.lon) || placeRecord.lon < -180 || placeRecord.lon > 180 ||
      placeRecord.confirmedByUser !== true ||
      (placeRecord.source !== 'gazetteer' && placeRecord.source !== 'manual') ||
      (placeRecord.country !== undefined && typeof placeRecord.country !== 'string') ||
      (placeRecord.elevationM !== undefined && !isFiniteNumber(placeRecord.elevationM))) return false;
  return hasExactKeys(inferred, ['dstAmbiguity', 'tzdataVersion', 'utcInstant', 'utcOffsetMinutes']) &&
    (inferred.dstAmbiguity === 'none' || inferred.dstAmbiguity === 'overlap-earlier-chosen') &&
    (inferred.utcInstant === null || isIsoTimestamp(inferred.utcInstant)) &&
    isUtcOffsetMinutes(inferred.utcOffsetMinutes) &&
    typeof inferred.tzdataVersion === 'string' &&
    hasExactKeys(notice, ['acceptedAt', 'policyVersion']) &&
    typeof notice.policyVersion === 'string' &&
    isIsoTimestamp(notice.acceptedAt);
}

function isEngineErrorCode(value: unknown): value is EngineError['code'] {
  return typeof value === 'string' && value in SAFE_ERROR_MESSAGES;
}

function safeEngineError(error: EngineError, correlationId: string): EngineError {
  const code = isEngineErrorCode(error.code) ? error.code : 'ENGINE_BAD_OUTPUT';
  return new EngineError(code, Boolean(error.retryable), correlationId, SAFE_ERROR_MESSAGES[code]);
}

function isAbortError(error: unknown): boolean {
  return Boolean(error && typeof error === 'object' && 'name' in error && error.name === 'AbortError');
}

function ephemerisFor(engine: VedicEngine): ChartResult['provenance']['ephemeris'] {
  if (engine.id === 'inhouse-ts-astronomy-engine') {
    return { source: 'astronomy-engine', version: engine.version };
  }
  if (engine.id === 'inhouse-vedastro-library' || engine.id === 'inhouse-swisseph') {
    return { source: 'swiss-ephemeris', version: engine.version };
  }
  return { source: 'other', version: 'n/a' };
}

function invalidRequest(req: CalculateRequest): string | null {
  if (!req || !isNormalizedBirth(req.birth) || !isCalculationSettings(req.settings) || !Array.isArray(req.want)) {
    return 'Calculation input is invalid.';
  }
  if (req.birth.latE4 < -900000 || req.birth.latE4 > 900000 || req.birth.lonE4 < -1800000 || req.birth.lonE4 > 1800000) {
    return 'Calculation input is invalid.';
  }
  const ids = featureIds();
  if (!req.want.length || !req.want.includes('d1') || req.want.some((feature) => !ids.includes(feature))) {
    return 'A valid D1 chart request is required.';
  }
  if (req.settings.ayanamsa !== 'lahiri' || req.settings.houseSystem !== 'whole-sign' ||
      req.settings.nodeConvention !== 'mean' || req.settings.topocentric !== false) {
    return 'Calculation settings are unsupported.';
  }
  if (req.referenceInstant !== undefined && !isIsoTimestamp(req.referenceInstant)) {
    return 'Calculation reference instant is invalid.';
  }
  return null;
}

function hasPayload(bundle: VedicBundle, feature: FeatureId): boolean {
  if (feature === 'd1') return true;
  if (feature === 'moon-details') {
    return bundle.d1.grahas.moon.nakshatra !== undefined && bundle.d1.grahas.moon.pada !== undefined;
  }
  if (feature === 'nodes') {
    return bundle.d1.grahas.rahu !== undefined && bundle.d1.grahas.ketu !== undefined;
  }
  if (feature === 'retrograde') {
    return Object.values(bundle.d1.grahas).every((placement) => placement.retrograde !== undefined);
  }
  if (feature === 'panchang') return bundle.panchang !== undefined;
  if (feature === 'dasha') return Boolean(bundle.dasha?.length && bundle.dashaMetadata);
  return Boolean(bundle.divisional?.[feature]);
}

function availability(bundle: VedicBundle, capabilities: EngineCapabilities, want: FeatureId[]): ChartResult['availability'] {
  return Object.fromEntries(
    Object.entries(capabilities.features).map(([feature, capability]) => [
      feature,
      !want.includes(feature as FeatureId) || capability.state !== 'available'
        ? { state: 'gated' as const, reason: 'UNSUPPORTED_FEATURE' as const }
        : hasPayload(bundle, feature as FeatureId)
          ? { state: 'available' as const }
          : { state: 'gated' as const, reason: 'ENGINE_BAD_OUTPUT' as const }
    ])
  );
}

export function createKundliOrchestrator(engine: VedicEngine, options: OrchestratorOptions = {}): KundliOrchestrator {
  const now = options.now ?? (() => new Date());
  const id = options.id ?? randomUUID;
  const nextCorrelationId = options.correlationId ?? randomUUID;

  return {
    async calculate(req): Promise<Result<ChartResult, EngineError>> {
      const requestRecord = req && typeof req === 'object' ? req as unknown as Record<string, unknown> : null;
      const correlationId = typeof requestRecord?.correlationId === 'string'
        ? requestRecord.correlationId
        : nextCorrelationId();
      const invalid = invalidRequest(req);
      if (invalid) {
        return { ok: false, error: new EngineError('INPUT_INVALID', false, correlationId, invalid) };
      }
      if (req.signal?.aborted) {
        return {
          ok: false,
          error: new EngineError('ENGINE_TIMEOUT', true, correlationId, 'The calculation was cancelled.')
        };
      }

      const referenceInstant = req.referenceInstant ??
        (req.want.includes('dasha') ? now().toISOString() : undefined);
      let bundle: VedicBundle;
      try {
        bundle = await engine.calculate(req.birth, req.settings, {
          want: req.want,
          signal: req.signal ?? new AbortController().signal,
          correlationId,
          referenceInstant
        });
      } catch (error) {
        if (req.signal?.aborted || isAbortError(error)) {
          return {
            ok: false,
            error: new EngineError('ENGINE_TIMEOUT', true, correlationId, SAFE_ERROR_MESSAGES.ENGINE_TIMEOUT)
          };
        }
        if (error instanceof EngineError) {
          return { ok: false, error: safeEngineError(error, correlationId) };
        }
        return {
          ok: false,
          error: new EngineError('ENGINE_BAD_OUTPUT', false, correlationId, 'The chart could not be calculated.')
        };
      }

      if (req.signal?.aborted) {
        return {
          ok: false,
          error: new EngineError('ENGINE_TIMEOUT', true, correlationId, SAFE_ERROR_MESSAGES.ENGINE_TIMEOUT)
        };
      }
      if (!isBundle(bundle)) {
        return {
          ok: false,
          error: new EngineError('ENGINE_BAD_OUTPUT', false, correlationId, 'The chart engine returned invalid data.')
        };
      }
      if (!sameSettings(bundle.settings, req.settings)) {
        return {
          ok: false,
          error: new EngineError('ENGINE_BAD_OUTPUT', false, correlationId, SAFE_ERROR_MESSAGES.ENGINE_BAD_OUTPUT)
        };
      }

      let capabilities: EngineCapabilities;
      try {
        capabilities = engine.capabilities();
      } catch {
        return {
          ok: false,
          error: new EngineError('ENGINE_BAD_OUTPUT', false, correlationId, 'The chart engine is unavailable.')
        };
      }
      if (!isCapabilities(capabilities) || capabilities.engine !== engine.id || capabilities.version !== engine.version) {
        return {
          ok: false,
          error: new EngineError('ENGINE_BAD_OUTPUT', false, correlationId, SAFE_ERROR_MESSAGES.ENGINE_BAD_OUTPUT)
        };
      }
       const { schema, settings, d1, d9, divisional, dasha, dashaMetadata, panchang, flags } = bundle;
      const result: ChartResult = {
        schema,
        settings,
        d1,
         ...(d9 === undefined ? {} : { d9 }),
          ...(divisional === undefined ? {} : { divisional }),
          ...(dasha === undefined ? {} : { dasha }),
          ...(dashaMetadata === undefined ? {} : { dashaMetadata }),
        ...(panchang === undefined ? {} : { panchang }),
        flags,
        provenance: {
          authority: engine.id,
          engineVersion: engine.version,
          ephemeris: ephemerisFor(engine),
          settingsApplied: {
            ayanamsa: req.settings.ayanamsa,
            nodeConvention: req.settings.nodeConvention
          },
          inputHash: inputHash(req.birth, req.settings, referenceInstant),
          bundleId: id(),
          correlationId,
          calculatedAt: now().toISOString(),
          singleAuthority: true
        },
         availability: availability(bundle, capabilities, req.want)
      };
      return { ok: true, value: result };
    },

    async verifyForOrder(submitted: KundliBlock): Promise<Result<KundliBlock, EngineError>> {
      const candidate = submitted as unknown;
      const candidateRecord = candidate && typeof candidate === 'object' ? candidate as Record<string, unknown> : null;
      const candidateChart = candidateRecord?.chart;
      const candidateProvenance = candidateChart && typeof candidateChart === 'object'
        ? (candidateChart as Record<string, unknown>).provenance
        : undefined;
      const correlationId = candidateProvenance && typeof candidateProvenance === 'object' &&
        typeof (candidateProvenance as Record<string, unknown>).correlationId === 'string'
        ? String((candidateProvenance as Record<string, unknown>).correlationId)
        : nextCorrelationId();
      if (!isKundliBlock(candidate)) {
        return {
          ok: false,
          error: new EngineError('INPUT_INVALID', false, correlationId, SAFE_ERROR_MESSAGES.INPUT_INVALID)
        };
      }
      if (candidate.chart.provenance.authority === 'user-supplied') {
        const rahu = candidate.chart.d1.grahas.rahu;
        const ketu = candidate.chart.d1.grahas.ketu;
        const signOpposite = ketu.sign === (rahu.sign + 6) % 12;
        const degreesOpposite = rahu.degInSign === undefined || ketu.degInSign === undefined ||
          Math.abs((((ketu.sign * 30 + ketu.degInSign) - (rahu.sign * 30 + rahu.degInSign)) % 360 + 360) % 360 - 180) < 1e-9;
        if (!signOpposite || !degreesOpposite) {
          return {
            ok: false,
            error: new EngineError('INPUT_INVALID', false, correlationId, SAFE_ERROR_MESSAGES.INPUT_INVALID)
          };
        }
        return { ok: true, value: submitted };
      }
      return {
        ok: false,
        error: new EngineError(
          'UNSUPPORTED_FEATURE',
          false,
          submitted.chart.provenance.correlationId,
          'Order verification is not available yet.'
        )
      };
    }
  };
}

export { inputHash, redact } from '../engine/contract.ts';
