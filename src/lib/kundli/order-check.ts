import { unsupportedGlyphs } from '../glyphs.ts';
import { checkKundli } from './validate.ts';
import type { GrahaPos, Kundli } from './types.ts';
import { createPlanAEngine } from './engine/ts/engine.ts';
import type { CalculationSettings, ChartResult, FeatureId, GrahaPlacement } from './engine/contract.ts';
import { createKundliOrchestrator } from './server/orchestrator.ts';
import { localToUtc } from './engine/ts/tz.ts';

export type KundliOrderIssue = {
  field: string;
  message: string;
  code?: 'kundali-stale';
};

export function validateKundaliForOrder(kundli: Kundli): KundliOrderIssue[] {
  const issues: KundliOrderIssue[] = checkKundli(kundli);
  const place = kundli.birth?.place.name;
  if (place) {
    const unsupported = unsupportedGlyphs(place);
    if (unsupported.length) {
      issues.push({
        field: 'birth.place.name',
        message: `These characters would print as empty boxes in the birth place: ${unsupported.join(' ')}`
      });
    }
  }
  return issues;
}

const ORDER_SETTINGS: CalculationSettings = {
  ayanamsa: 'lahiri',
  houseSystem: 'whole-sign',
  nodeConvention: 'mean',
  topocentric: false,
  rulesetVersion: 'kundli-rules-1'
};

function sameNumber(left: number | undefined, right: number | undefined): boolean {
  return left === undefined || right === undefined
    ? left === right
    : Math.abs(left - right) < 1e-9;
}

function samePlacement(actual: GrahaPos, expected: GrahaPlacement): boolean {
  return actual.sign === expected.sign &&
    sameNumber(actual.deg, expected.degInSign) &&
    actual.nakshatra === expected.nakshatra &&
    actual.pada === expected.pada &&
    actual.retro === expected.retrograde;
}

function sameChart(actual: Kundli['chart'], expected: ChartResult['d1']): boolean {
  if (actual.lagna !== (expected.lagna?.sign ?? null) ||
      !sameNumber(actual.lagnaDeg, expected.lagna?.degInSign)) return false;
  return Object.entries(expected.grahas).every(([graha, placement]) =>
    samePlacement(actual.grahas[graha as keyof typeof actual.grahas], placement)
  );
}

function sameAvailability(
  actual: NonNullable<NonNullable<Kundli['report']>['availability']>,
  expected: ChartResult['availability']
): boolean {
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected).sort();
  return JSON.stringify(actualKeys) === JSON.stringify(expectedKeys) &&
    expectedKeys.every((key) => actual[key]?.state === expected[key].state &&
      actual[key]?.reason === expected[key].reason);
}

function computedMismatch(kundli: Extract<Kundli, { mode: 'computed' }>, result: ChartResult): boolean {
  const report = kundli.report;
  if (!sameChart(kundli.chart, result.d1) ||
      report.provenance.authority !== result.provenance.authority ||
      report.provenance.engineVersion !== result.provenance.engineVersion ||
      report.provenance.inputHash !== result.provenance.inputHash ||
      report.provenance.singleAuthority !== true ||
      report.settings?.rulesetVersion !== result.settings.rulesetVersion ||
      !sameAvailability(report.availability, result.availability)) {
    return true;
  }

  const expectedCharts = result.divisional ?? {};
  const actualCharts = report.charts ?? {};
  if (JSON.stringify(Object.keys(actualCharts).sort()) !== JSON.stringify(Object.keys(expectedCharts).sort())) return true;
  for (const [kind, expected] of Object.entries(expectedCharts)) {
    const actual = actualCharts[kind as keyof typeof actualCharts];
    if (!actual || actual.lagna !== expected.lagna.sign || !sameNumber(actual.lagnaDeg, expected.lagna.degInSign)) return true;
    for (const [graha, placement] of Object.entries(expected.grahas)) {
      if (!samePlacement(actual.grahas[graha as keyof typeof actual.grahas], placement)) return true;
    }
  }

  return JSON.stringify(report.dasha ?? []) !== JSON.stringify(result.dasha ?? []) ||
    JSON.stringify(report.dashaMetadata ?? null) !== JSON.stringify(result.dashaMetadata ?? null);
}

function requestedFeatures(kundli: Extract<Kundli, { mode: 'computed' }>): FeatureId[] {
  const requested = Object.entries(kundli.report.availability)
    .filter(([, capability]) => capability.state === 'available')
    .map(([feature]) => feature as FeatureId);
  return requested.includes('d1') ? requested : ['d1'];
}

export async function verifyKundaliForOrder(kundli: Kundli): Promise<KundliOrderIssue[]> {
  const issues = validateKundaliForOrder(kundli);
  if (kundli.mode === 'manual' || issues.length) return issues;

  if (!kundli.birth.time) {
    return [...issues, { field: 'birth.time', message: 'A calculated Kundali requires an exact birth time.', code: 'kundali-stale' }];
  }

  let normalizedBirth;
  try {
    const utc = localToUtc(kundli.birth.date, kundli.birth.time, kundli.birth.zone);
    normalizedBirth = {
      localDate: kundli.birth.date,
      localTime: kundli.birth.time,
      utcInstant: utc.utcInstant,
      utcOffsetMinutes: utc.offsetMinutes,
      latE4: Math.round(kundli.birth.place.lat * 1e4),
      lonE4: Math.round(kundli.birth.place.lon * 1e4),
      precision: { kind: 'exact' as const }
    };
  } catch {
    return [...issues, { field: 'birth', message: 'The calculated Kundali birth input is invalid.', code: 'kundali-stale' }];
  }

  const result = await createKundliOrchestrator(createPlanAEngine()).calculate({
    birth: normalizedBirth,
    settings: ORDER_SETTINGS,
    want: requestedFeatures(kundli),
    ...(kundli.report.dashaMetadata?.referenceInstant
      ? { referenceInstant: kundli.report.dashaMetadata.referenceInstant }
      : {}),
    correlationId: 'order-verification'
  });
  if (!result.ok || computedMismatch(kundli, result.value)) {
    return [...issues, { field: 'kundli', message: 'The calculated Kundali is stale or invalid.', code: 'kundali-stale' }];
  }
  return issues;
}
