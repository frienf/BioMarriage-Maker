import {
  EngineError,
  type CalculationSettings,
  type NormalizedBirth,
  type VedicEngine
} from './contract.ts';
import type { DivisionalChartKind } from '../charts/types.ts';

const VARGA_CHECKS = [
  ['d2', 0, 15, 3], ['d3', 2, 12, 6], ['d4', 2, 7.5, 5],
  ['d7', 1, 30 / 7, 8], ['d9', 1, 10 / 3, 10], ['d10', 1, 15, 2],
  ['d12', 11, 27.5, 10], ['d16', 1, 7.5, 8], ['d20', 1, 6, 1],
  ['d24', 0, 15, 4], ['d27', 3, 10, 6], ['d30', 0, 5, 10],
  ['d40', 1, 15, 2], ['d45', 1, 10, 7], ['d60', 11, 15, 5]
] as const;

const D30_CHECKS = [
  [0, 0, 7], [0, 5, 10], [0, 10, 8], [0, 18, 2], [0, 25, 1],
  [1, 0, 1], [1, 5, 5], [1, 12, 8], [1, 20, 9], [1, 25, 0]
] as const;

type VargaPlacement = (kind: DivisionalChartKind, sign: number, degree: number) => { sign: number };

export function runVargaSelfCheck(placement: VargaPlacement): void {
  for (const [kind, sign, degree, expectedSign] of VARGA_CHECKS) {
    if (placement(kind, sign, degree).sign !== expectedSign) {
      throw new Error(`varga mismatch: ${kind}`);
    }
  }
  for (const [sign, degree, expectedSign] of D30_CHECKS) {
    if (placement('d30', sign, degree).sign !== expectedSign) {
      throw new Error(`varga mismatch: d30-${sign}`);
    }
  }
}

export interface PlanACanaryFixture {
  readonly id: string;
  readonly birth: NormalizedBirth;
  readonly settings: CalculationSettings;
  readonly expected: {
    readonly lagnaSign: number;
    readonly sunSign: number;
    readonly moonSign: number;
    readonly rahuSign: number;
    readonly ketuSign: number;
  };
}

const CANARY_SETTINGS: CalculationSettings = {
  ayanamsa: 'lahiri',
  houseSystem: 'whole-sign',
  nodeConvention: 'mean',
  topocentric: false,
  rulesetVersion: 'kundli-rules-1'
};

export const PLAN_A_CANARY_FIXTURES: readonly PlanACanaryFixture[] = Object.freeze([
  {
    id: 'j2000-mumbai-meridian',
    birth: {
      localDate: '2000-01-01',
      localTime: '12:00',
      utcInstant: '2000-01-01T12:00:00.000Z',
      utcOffsetMinutes: 0,
      latE4: 0,
      lonE4: 0,
      precision: { kind: 'exact' }
    },
    settings: CANARY_SETTINGS,
    expected: {
      lagnaSign: 11,
      sunSign: 8,
      moonSign: 6,
      rahuSign: 3,
      ketuSign: 9
    }
  }
]);

export async function runSelfCheck(
  engine: Pick<VedicEngine, 'calculate'>,
  fixtures: readonly PlanACanaryFixture[] = PLAN_A_CANARY_FIXTURES,
  placement?: VargaPlacement
): Promise<void> {
  try {
    if (placement) runVargaSelfCheck(placement);
    for (const fixture of fixtures) {
      const bundle = await engine.calculate(fixture.birth, fixture.settings, {
        want: ['d1'],
        signal: new AbortController().signal,
        correlationId: `self-check:${fixture.id}`
      });
      const actual = {
        lagnaSign: bundle.d1.lagna?.sign,
        sunSign: bundle.d1.grahas.sun.sign,
        moonSign: bundle.d1.grahas.moon.sign,
        rahuSign: bundle.d1.grahas.rahu.sign,
        ketuSign: bundle.d1.grahas.ketu.sign
      };
      if (Object.keys(fixture.expected).some((key) =>
        actual[key as keyof typeof actual] !== fixture.expected[key as keyof typeof fixture.expected]
      )) {
        throw new Error('canary mismatch');
      }
    }
  } catch {
    throw new EngineError(
      'ENGINE_SELF_CHECK_FAILED',
      false,
      'self-check',
      'The chart engine failed its self-check.'
    );
  }
}
