import {
  EngineError,
  type EngineCapabilities,
  type NormalizedBirth,
  type VedicBundle,
  type VedicEngine
} from '../../engine/contract.ts';
import { DIVISIONAL_CHART_KINDS, type DivisionalChartKind } from '../../charts/types.ts';
import { geocentricEclipticOfDate } from '../../astronomy/adapter.ts';
import { ascendantTropicalDeg } from './ascendant.ts';
import { lahiriAyanamsaDeg } from './ayanamsa.ts';
import { ketuFromRahu, meanLunarNodeLonDeg } from './nodes.ts';
import { nakshatraOf, norm360, signOf } from './nakshatra.ts';
import { divisionalPlacement } from './vargas.ts';
import { buildVimshottariPeriods, NAKSHATRA_SPAN } from './vimshottari.ts';
import { runSelfCheck } from '../self-check.ts';

// Refresh this content hash whenever the in-house Plan A rules modules change.
export const PLAN_A_ENGINE_VERSION =
  'astronomy-engine@2.1.19+kundli-rules-sha256:3857b483e433a65fb1555eb193deb6f439f6c4bf1c534e9e3c18a35a4bc60d36';

const PLANETS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const;
const FEATURES: EngineCapabilities['features'] = {
  d1: { state: 'available' },
  'moon-details': { state: 'gated', reason: 'P2-2 does not expose moon detail fields.' },
  nodes: { state: 'gated', reason: 'Pending independent node validation gate G10.' },
  retrograde: { state: 'gated', reason: 'Retrograde fields are not implemented in P2-2.' },
  d2: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d3: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d4: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d7: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d9: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d10: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d12: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d16: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d20: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d24: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d27: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d30: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d40: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d45: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  d60: { state: 'gated', reason: 'Pending independent divisional comparison evidence.' },
  panchang: { state: 'gated', reason: 'Panchang is not implemented in P2-2.' },
  dasha: { state: 'gated', reason: 'Pending independent Vimshottari comparison evidence.' }
};

function engineError(code: 'INPUT_INVALID' | 'UNSUPPORTED_FEATURE' | 'ENGINE_TIMEOUT' | 'ENGINE_SELF_CHECK_FAILED', correlationId: string): EngineError {
  const messages = {
    INPUT_INVALID: 'Calculation input is invalid.',
    UNSUPPORTED_FEATURE: 'The requested chart feature is unavailable.',
    ENGINE_TIMEOUT: 'The chart calculation took too long.',
    ENGINE_SELF_CHECK_FAILED: 'The chart engine failed its self-check.'
  };
  return new EngineError(code, code === 'ENGINE_TIMEOUT', correlationId, messages[code]);
}

function utcDate(birth: NormalizedBirth, correlationId: string): Date {
  if (birth.precision.kind !== 'exact') throw engineError('UNSUPPORTED_FEATURE', correlationId);
  if (birth.utcInstant === null) throw engineError('INPUT_INVALID', correlationId);
  const date = new Date(birth.utcInstant);
  if (!Number.isFinite(date.getTime())) throw engineError('INPUT_INVALID', correlationId);
  return date;
}

function placement(tropicalLonDeg: number, ayanamsaDeg: number, lagnaSign: number) {
  const siderealLonDeg = norm360(tropicalLonDeg - ayanamsaDeg);
  const nakshatra = nakshatraOf(siderealLonDeg);
  return {
    sign: signOf(siderealLonDeg),
    house: ((signOf(siderealLonDeg) - lagnaSign + 12) % 12) + 1,
    degInSign: siderealLonDeg % 30,
    nakshatra: nakshatra.index,
    pada: nakshatra.pada
  };
}

function divisionalChart(kind: DivisionalChartKind, d1: VedicBundle['d1']) {
  const lagna = d1.lagna;
  if (!lagna || lagna.degInSign === undefined) throw new RangeError('D1 lagna degree is required');
  const derivedLagna = divisionalPlacement(kind, lagna.sign, lagna.degInSign);
  const grahas = Object.fromEntries(
    Object.entries(d1.grahas).map(([graha, source]) => {
      const derived = divisionalPlacement(kind, source.sign, source.degInSign!);
      return [graha, {
        sign: derived.sign,
        degInSign: derived.degInSign,
        house: ((derived.sign - derivedLagna.sign + 12) % 12) + 1,
        ...(source.retrograde === undefined ? {} : { retrograde: source.retrograde })
      }];
    })
  ) as VedicBundle['d1']['grahas'];
  return {
    lagna: { sign: derivedLagna.sign, degInSign: derivedLagna.degInSign },
    grahas
  };
}

export function createPlanAEngine(): VedicEngine {
  const engine: VedicEngine = {
    id: 'inhouse-ts-astronomy-engine',
    version: PLAN_A_ENGINE_VERSION,
    capabilities: () => ({
      engine: 'inhouse-ts-astronomy-engine',
      version: PLAN_A_ENGINE_VERSION,
      features: Object.fromEntries(
        Object.entries(FEATURES).map(([feature, capability]) => [feature, { ...capability }])
      ) as EngineCapabilities['features'],
      maxConcurrent: 1
    }),
    selfCheck: () => runSelfCheck(engine),
    calculate: async (birth, settings, opts): Promise<VedicBundle> => {
      if (opts.signal.aborted) throw engineError('ENGINE_TIMEOUT', opts.correlationId);
      if (settings.ayanamsa !== 'lahiri' || settings.houseSystem !== 'whole-sign' ||
        settings.nodeConvention !== 'mean' || settings.topocentric !== false) {
        throw engineError('UNSUPPORTED_FEATURE', opts.correlationId);
      }
      if (opts.want.some((feature) => FEATURES[feature as keyof typeof FEATURES]?.state !== 'available')) {
        throw engineError('UNSUPPORTED_FEATURE', opts.correlationId);
      }

      const utc = utcDate(birth, opts.correlationId);
      const ayanamsaDeg = lahiriAyanamsaDeg(utc);
      const lagnaTropicalDeg = ascendantTropicalDeg(utc, birth.latE4 / 1e4, birth.lonE4 / 1e4);
      const lagnaSiderealDeg = norm360(lagnaTropicalDeg - ayanamsaDeg);
      const lagnaSign = signOf(lagnaSiderealDeg);
      const grahas = Object.fromEntries(
        PLANETS.map((planet) => [planet, placement(
          geocentricEclipticOfDate(planet, utc).lonDeg,
          ayanamsaDeg,
          lagnaSign
        )])
      ) as Record<typeof PLANETS[number], ReturnType<typeof placement>>;
      const rahu = placement(meanLunarNodeLonDeg(utc), ayanamsaDeg, lagnaSign);
      const ketu = placement(ketuFromRahu(meanLunarNodeLonDeg(utc)), ayanamsaDeg, lagnaSign);
      const flags = [
        ...(birth.localDate < '1955-01-01' ? ['pre-1955-local-clock-note' as const] : [])
      ];

      const divisional = Object.fromEntries(
        DIVISIONAL_CHART_KINDS
          .filter((kind) => opts.want.includes(kind))
          .map((kind) => [kind, divisionalChart(kind, {
            lagna: { sign: lagnaSign, degInSign: lagnaSiderealDeg % 30 },
            grahas: { ...grahas, rahu, ketu }
          })])
      ) as NonNullable<VedicBundle['divisional']>;
      const moon = grahas.moon;
      const dasha = opts.want.includes('dasha') && moon.degInSign !== undefined && moon.nakshatra !== undefined
        ? buildVimshottariPeriods({
          moonNakshatra: moon.nakshatra,
          degreeIntoNakshatra: moon.sign * 30 + moon.degInSign - moon.nakshatra * NAKSHATRA_SPAN,
          birthInstant: birth.utcInstant!,
          referenceInstant: opts.referenceInstant ?? birth.utcInstant!
        })
        : undefined;
      const dashaMetadata = dasha?.length ? {
        system: 'vimshottari' as const,
        yearLengthDays: 365.2425 as const,
        birthInstant: birth.utcInstant!,
        referenceInstant: opts.referenceInstant ?? birth.utcInstant!
      } : undefined;

      return {
        schema: 'kundli.chart.v1',
        settings,
        d1: {
          lagna: {
            sign: lagnaSign,
            degInSign: lagnaSiderealDeg % 30
          },
          grahas: { ...grahas, rahu, ketu }
        },
        ...(Object.keys(divisional).length ? { divisional } : {}),
        ...(dasha?.length ? { dasha } : {}),
        ...(dashaMetadata ? { dashaMetadata } : {}),
        ...(divisional.d9 ? {
          d9: { signs: Object.fromEntries(
            Object.entries(divisional.d9.grahas).map(([graha, value]) => [graha, value.sign])
          ) as Record<keyof VedicBundle['d1']['grahas'], number> }
          } : {}),
        flags
      };
    }
  };
  return engine;
}
