import {
  EngineError,
  type CalculationSettings,
  type NormalizedBirth,
  type VedicEngine
} from './contract.ts';
import { divisionalPlacement } from './ts/vargas.ts';

const VARGA_CHECKS = [
  ['d2', 0, 15, 3], ['d3', 2, 12, 6], ['d4', 2, 7.5, 5],
  ['d7', 1, 30 / 7, 8], ['d9', 1, 10 / 3, 10], ['d10', 1, 15, 2],
  ['d12', 11, 27.5, 10], ['d16', 1, 7.5, 8], ['d20', 1, 6, 0],
  ['d24', 0, 15, 4], ['d27', 3, 10, 6], ['d30', 0, 5, 10],
  ['d40', 1, 15, 2], ['d45', 1, 10, 7], ['d60', 11, 15, 5]
] as const;

export function runVargaSelfCheck(): void {
  for (const [kind, sign, degree, expectedSign] of VARGA_CHECKS) {
    if (divisionalPlacement(kind, sign, degree).sign !== expectedSign) {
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
    runVargaSelfCheck();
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
