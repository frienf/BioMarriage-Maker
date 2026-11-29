import {
  EngineError,
  type CalculationSettings,
  type NormalizedBirth,
  type VedicBundle,
  type VedicEngine
} from './contract.ts';
import type { DivisionalChartKind } from '../charts/types.ts';
import { divisionalPlacement } from './ts/vargas.ts';

const VARGA_CANARY_EXPECTED = {
  d2: [4, 3], d3: [3, 0], d4: [5, 2], d7: [9, 11], d9: [8, 4],
  d10: [0, 1], d12: [6, 2], d16: [5, 4], d20: [3, 3], d24: [3, 1],
  d27: [8, 10], d30: [8, 8], d40: [3, 6], d45: [7, 2], d60: [10, 5]
} as const;

type VargaBoundaryCanary = Readonly<{ inputSign: number; degree: number; sign: number }>;

/**
 * Independent boundary expectations for the rules with convention-sensitive
 * anchors and non-uniform transitions. The values are kept separate from the
 * mapper, then checked against it by the engine self-check.
 */
export const VARGA_BOUNDARY_CANARIES: Readonly<{
  d16: readonly VargaBoundaryCanary[];
  d20: readonly VargaBoundaryCanary[];
  d30: readonly VargaBoundaryCanary[];
}> = Object.freeze({
  d16: Object.freeze([
    { inputSign: 1, degree: 0, sign: 4 },
    { inputSign: 1, degree: 7.5, sign: 8 },
    { inputSign: 1, degree: 15, sign: 0 },
    { inputSign: 1, degree: 22.5, sign: 4 }
  ]),
  d20: Object.freeze([
    { inputSign: 1, degree: 0, sign: 8 },
    { inputSign: 1, degree: 1.5, sign: 9 },
    { inputSign: 1, degree: 3, sign: 10 },
    { inputSign: 1, degree: 4.5, sign: 11 }
  ]),
  d30: Object.freeze([
    { inputSign: 0, degree: 0, sign: 7 },
    { inputSign: 0, degree: 5, sign: 10 },
    { inputSign: 0, degree: 10, sign: 8 },
    { inputSign: 0, degree: 18, sign: 2 },
    { inputSign: 0, degree: 25, sign: 1 }
  ])
});

export function runVargaBoundarySelfCheck(): void {
  for (const [kind, canaries] of Object.entries(VARGA_BOUNDARY_CANARIES)) {
    if (canaries.length < 2 ||
        canaries[0].degree !== 0 ||
        canaries.some(({ inputSign, degree, sign }, index) =>
          !Number.isInteger(inputSign) || inputSign < 0 || inputSign > 11 ||
          !Number.isInteger(sign) || sign < 0 || sign > 11 ||
          (index > 0 && degree <= canaries[index - 1].degree))) {
      throw new Error(`varga boundary mismatch: ${kind}`);
    }
    for (const canary of canaries) {
      const actual = divisionalPlacement(kind as DivisionalChartKind, canary.inputSign, canary.degree);
      if (actual.sign !== canary.sign) throw new Error(`varga boundary mismatch: ${kind}`);
    }
  }
}

export function runVargaSelfCheck(bundle: VedicBundle): void {
  for (const [kind, [lagna, sun]] of Object.entries(VARGA_CANARY_EXPECTED)) {
    const chart = bundle.divisional?.[kind as DivisionalChartKind];
    const derivedLagna = bundle.d1.lagna?.degInSign === undefined
      ? undefined
      : divisionalPlacement(kind as DivisionalChartKind, bundle.d1.lagna.sign, bundle.d1.lagna.degInSign).sign;
    const derivedSun = bundle.d1.grahas.sun.degInSign === undefined
      ? undefined
      : divisionalPlacement(kind as DivisionalChartKind, bundle.d1.grahas.sun.sign, bundle.d1.grahas.sun.degInSign).sign;
    if (chart
      ? chart.lagna.sign !== lagna || chart.grahas.sun.sign !== sun
      : derivedLagna !== lagna || derivedSun !== sun) {
      throw new Error(`varga mismatch: ${kind}`);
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
  fixtures: readonly PlanACanaryFixture[] = PLAN_A_CANARY_FIXTURES
): Promise<void> {
  try {
    runVargaBoundarySelfCheck();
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
      runVargaSelfCheck(bundle);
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
