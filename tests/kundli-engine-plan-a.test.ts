import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { CalculationSettings, NormalizedBirth } from '../src/lib/kundli/engine/contract.ts';
import { createKundliOrchestrator } from '../src/lib/kundli/server/orchestrator.ts';
import {
  geocentricEclipticOfDate,
  greenwichApparentSiderealHours
} from '../src/lib/kundli/astronomy/adapter.ts';
import { localToUtc } from '../src/lib/kundli/engine/ts/tz.ts';
import { lahiriAyanamsaDeg } from '../src/lib/kundli/engine/ts/ayanamsa.ts';
import {
  ascendantFromRamc,
  ascendantTropicalDeg,
  meanObliquityDeg
} from '../src/lib/kundli/engine/ts/ascendant.ts';
import {
  ketuFromRahu,
  meanLunarNodeLonDeg
} from '../src/lib/kundli/engine/ts/nodes.ts';
import {
  nakshatraOf,
  norm360,
  signOf
} from '../src/lib/kundli/engine/ts/nakshatra.ts';
import { createPlanAEngine, PLAN_A_ENGINE_VERSION } from '../src/lib/kundli/engine/ts/engine.ts';
import { divisionalPlacement } from '../src/lib/kundli/engine/ts/vargas.ts';
import {
  PLAN_A_CANARY_FIXTURES,
  runSelfCheck,
  runVargaSelfCheck
} from '../src/lib/kundli/engine/self-check.ts';

const settings: CalculationSettings = {
  ayanamsa: 'lahiri',
  houseSystem: 'whole-sign',
  nodeConvention: 'mean',
  topocentric: false,
  rulesetVersion: 'kundli-rules-1'
};

const birth: NormalizedBirth = {
  localDate: '1990-06-15',
  localTime: '12:00',
  utcInstant: '1990-06-15T06:30:00.000Z',
  utcOffsetMinutes: 330,
  latE4: 190760,
  lonE4: 728777,
  precision: { kind: 'exact' }
};

test('localToUtc resolves standard time and rejects a DST gap', () => {
  assert.deepEqual(
    localToUtc('2024-01-15', '12:00', 'Asia/Kolkata'),
    {
      utcInstant: '2024-01-15T06:30:00.000Z',
      offsetMinutes: 330,
      ambiguity: 'none',
      tzdataVersion: 'runtime-intl'
    }
  );
  assert.equal(
    localToUtc('2024-01-15', '12:00', 'Asia/Calcutta').utcInstant,
    '2024-01-15T06:30:00.000Z'
  );
  assert.throws(
    () => localToUtc('2024-03-10', '02:30', 'America/New_York'),
    (error: unknown) => error instanceof Error && error.name === 'EngineError'
  );
  assert.equal(localToUtc('2020-07-01', '12:00', 'America/New_York').utcInstant, '2020-07-01T16:00:00.000Z');
  assert.equal(localToUtc('2020-01-01', '12:00', 'America/New_York').utcInstant, '2020-01-01T17:00:00.000Z');
  assert.equal(localToUtc('1943-06-15', '12:00', 'Asia/Kolkata').utcInstant, '1943-06-15T05:30:00.000Z');
  const historical = localToUtc('1900-03-01', '12:00', 'Asia/Kolkata');
  assert.equal(historical.utcInstant, '1900-03-01T06:38:50.000Z');
  assert.ok(!Number.isInteger(historical.offsetMinutes));
  assert.throws(() => localToUtc('2021-02-30', '12:00', 'Asia/Kolkata'));
  assert.throws(() => localToUtc('2021-01-01', '25:00', 'Asia/Kolkata'));
  assert.throws(() => localToUtc('2021-01-01', '12:00', 'Mars/Olympus'));
});

test('localToUtc chooses the earlier instant for an overlap', () => {
  const result = localToUtc('2024-11-03', '01:30', 'America/New_York');
  assert.equal(result.utcInstant, '2024-11-03T05:30:00.000Z');
  assert.equal(result.offsetMinutes, -240);
  assert.equal(result.ambiguity, 'overlap-earlier-chosen');
});

test('Astronomy Engine adapter returns geocentric true ecliptic-of-date values', () => {
  const date = new Date('1990-06-15T06:30:00.000Z');
  for (const body of ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'] as const) {
    const position = geocentricEclipticOfDate(body, date);
    assert.ok(position.lonDeg >= 0 && position.lonDeg < 360);
    assert.ok(position.latDeg >= -90 && position.latDeg <= 90);
    assert.ok(position.distAu > 0);
  }
  const siderealHours = greenwichApparentSiderealHours(date);
  assert.ok(siderealHours >= 0 && siderealHours < 24);
  const near = (actual: number, expected: number, tolerance: number) => {
    const distance = Math.abs(((actual - expected + 180) % 360 + 360) % 360 - 180);
    assert.ok(distance <= tolerance, `${actual} is not within ${tolerance}° of ${expected}°`);
  };
  near(geocentricEclipticOfDate('sun', new Date('2024-03-20T03:06:00.000Z')).lonDeg, 0, 0.02);
  near(geocentricEclipticOfDate('sun', new Date('2023-06-21T14:58:00.000Z')).lonDeg, 90, 0.02);
  const newMoon = new Date('2024-04-08T18:21:00.000Z');
  near(
    geocentricEclipticOfDate('moon', newMoon).lonDeg,
    geocentricEclipticOfDate('sun', newMoon).lonDeg,
    0.05
  );
  const expectedPlanets: Record<'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn', number> = {
    mercury: 17.441861,
    venus: 340.171427,
    mars: 327.77345,
    jupiter: 44.884561,
    saturn: 342.224048
  };
  for (const [body, expected] of Object.entries(expectedPlanets) as Array<[keyof typeof expectedPlanets, number]>) {
    assert.ok(Math.abs(geocentricEclipticOfDate(body, new Date('2024-03-20T03:06:00.000Z')).lonDeg - expected) < 0.00001);
  }
});

test('pure Plan A math normalizes signs, nakshatras, nodes, and ascendant', () => {
  assert.equal(norm360(-10), 350);
  assert.equal(signOf(360), 0);
  assert.deepEqual(nakshatraOf(0), { index: 0, pada: 1 });
  assert.deepEqual(nakshatraOf(13.333333333333334), { index: 1, pada: 1 });

  const rahu = meanLunarNodeLonDeg(new Date('2000-01-01T12:00:00.000Z'));
  assert.ok(Math.abs(rahu - 125.0446) < 0.01);
  assert.equal(ketuFromRahu(rahu), norm360(rahu + 180));
  const ayanamsa = lahiriAyanamsaDeg(new Date('2000-01-01T12:00:00.000Z'));
  assert.ok(ayanamsa >= 23.84 && ayanamsa <= 23.87);
  const nextYear = lahiriAyanamsaDeg(new Date('2026-01-01T00:00:00.000Z')) -
    lahiriAyanamsaDeg(new Date('2025-01-01T00:00:00.000Z'));
  assert.ok(nextYear >= 0.0137 && nextYear <= 0.0142);

  const obliquity = meanObliquityDeg(new Date('2000-01-01T12:00:00.000Z'));
  assert.ok(ascendantFromRamc(0, 0, obliquity) < 90.01 && ascendantFromRamc(0, 0, obliquity) > 89.99);
  assert.ok(ascendantFromRamc(90, 0, obliquity) < 180.01 && ascendantFromRamc(90, 0, obliquity) > 179.99);
  assert.ok(ascendantFromRamc(180, 0, obliquity) < 270.01 && ascendantFromRamc(180, 0, obliquity) > 269.99);
  assert.ok(ascendantFromRamc(0, 19, 23.44) < 97.85 && ascendantFromRamc(0, 19, 23.44) > 97.75);
  assert.ok(ascendantTropicalDeg(new Date('2000-01-01T12:00:00.000Z'), 19.076, 72.8777) >= 0);
});

test('Plan A engine assembles a deterministic whole-sign D1 bundle', async () => {
  const engine = createPlanAEngine();
  assert.match(PLAN_A_ENGINE_VERSION, /^astronomy-engine@2\.1\.19\+kundli-rules-sha256:[a-f0-9]{64}$/);
  const capabilities = engine.capabilities();
  assert.equal(capabilities.features.d1.state, 'available');
  assert.equal(capabilities.features.nodes.state, 'gated');
  assert.equal(capabilities.features.d9.state, 'available');
  for (const kind of ['d2', 'd3', 'd4', 'd7', 'd9', 'd10', 'd12', 'd16', 'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60'] as const) {
    assert.equal(capabilities.features[kind].state, 'available');
  }
  const first = await engine.calculate(birth, settings, {
    want: ['d1'],
    signal: new AbortController().signal,
    correlationId: 'correlation-id'
  });
  const second = await engine.calculate(birth, settings, {
    want: ['d1'],
    signal: new AbortController().signal,
    correlationId: 'different-correlation-id'
  });

  assert.equal(first.schema, 'kundli.chart.v1');
  assert.deepEqual(first, second);
  assert.equal(first.settings.nodeConvention, 'mean');
  assert.ok(first.d1.lagna);
  assert.equal(Object.keys(first.d1.grahas).length, 9);
  for (const placement of Object.values(first.d1.grahas)) {
    assert.ok(placement.sign >= 0 && placement.sign < 12);
    assert.ok(placement.house >= 1 && placement.house <= 12);
    assert.ok(placement.degInSign !== undefined);
    assert.ok(placement.nakshatra !== undefined);
    assert.ok(placement.pada !== undefined);
  }
  assert.equal(
    first.d1.grahas.ketu.sign,
    (first.d1.grahas.rahu.sign + 6) % 12
  );
  assert.deepEqual(first.flags, []);
});

test('Plan A derives only requested divisional placements from degree-aware D1', async () => {
  const engine = createPlanAEngine();
  const result = await engine.calculate(birth, settings, {
    want: ['d1', 'd9', 'd30'],
    signal: new AbortController().signal,
    correlationId: 'divisional'
  });

  assert.deepEqual(Object.keys(result.divisional ?? {}).sort(), ['d30', 'd9']);
  assert.equal(result.divisional?.d9?.grahas.sun.sign,
    divisionalPlacement('d9', result.d1.grahas.sun.sign, result.d1.grahas.sun.degInSign!).sign);
  assert.equal(result.divisional?.d30?.grahas.sun.sign,
    divisionalPlacement('d30', result.d1.grahas.sun.sign, result.d1.grahas.sun.degInSign!).sign);
  assert.equal(result.divisional?.d9?.grahas.sun.nakshatra, result.d1.grahas.sun.nakshatra);
  assert.equal(result.divisional?.d9?.grahas.sun.pada, result.d1.grahas.sun.pada);
  assert.equal(result.divisional?.d9?.grahas.sun.house, ((result.divisional.d9!.grahas.sun.sign -
    result.divisional.d9!.lagna.sign + 12) % 12) + 1);
  assert.equal(result.d9?.signs.sun, result.divisional?.d9?.grahas.sun.sign);
});

test('Plan A rejects gated features instead of calculating unrequested output', async () => {
  await assert.rejects(
    () => createPlanAEngine().calculate(birth, settings, {
      want: ['d1', 'nodes'],
      signal: new AbortController().signal,
      correlationId: 'gated-feature'
    }),
    (error: unknown) => error instanceof Error && 'code' in error && error.code === 'UNSUPPORTED_FEATURE'
  );
});

test('Plan A engine version hash matches its canonical rules files', () => {
  const files = [
    'src/lib/kundli/astronomy/adapter.ts',
    'src/lib/kundli/engine/ts/ayanamsa.ts',
    'src/lib/kundli/engine/ts/ascendant.ts',
    'src/lib/kundli/engine/ts/engine.ts',
    'src/lib/kundli/engine/ts/nakshatra.ts',
    'src/lib/kundli/engine/ts/nodes.ts',
    'src/lib/kundli/engine/ts/tz.ts',
    'src/lib/kundli/engine/ts/vargas.ts'
  ];
  const canonical = files.map((file) => {
    const contents = readFileSync(file, 'utf8').replace(
      /kundli-rules-sha256:[0-9a-f]{64}/,
      'kundli-rules-sha256:<rules>'
    );
    return `${file}\0${contents}`;
  }).join('\0');
  const hash = createHash('sha256').update(canonical).digest('hex');
  assert.equal(PLAN_A_ENGINE_VERSION.split(':').at(-1), hash);
});

test('Plan A gates unknown and approximate times until P2-5', async () => {
  const engine = createPlanAEngine();
  await assert.rejects(
    () => engine.calculate(
      { ...birth, utcInstant: null, utcOffsetMinutes: null, precision: { kind: 'unknown' } },
      settings,
      { want: ['d1'], signal: new AbortController().signal, correlationId: 'unknown-time' }
    ),
    (error: unknown) => error instanceof Error && 'code' in error && error.code === 'UNSUPPORTED_FEATURE'
  );
  await assert.rejects(
    () => engine.calculate(
      { ...birth, precision: { kind: 'approximate', plusMinusMinutes: 5 } },
      settings,
      { want: ['d1'], signal: new AbortController().signal, correlationId: 'approx-time' }
    ),
    (error: unknown) => error instanceof Error && 'code' in error && error.code === 'UNSUPPORTED_FEATURE'
  );
});

test('historical fractional timezone offsets survive the orchestrator boundary', async () => {
  const local = localToUtc('1900-03-01', '12:00', 'Asia/Kolkata');
  const result = await createKundliOrchestrator(createPlanAEngine()).calculate({
    birth: {
      ...birth,
      localDate: '1900-03-01',
      localTime: '12:00',
      utcInstant: local.utcInstant,
      utcOffsetMinutes: local.offsetMinutes,
      precision: { kind: 'exact' }
    },
    settings,
    want: ['d1']
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.value.flags, ['pre-1955-local-clock-note']);
});

test('Plan A self-check passes its canary fixtures and fails a wrong canary', async () => {
  const engine = createPlanAEngine();
  await engine.selfCheck();

  const [canary] = PLAN_A_CANARY_FIXTURES;
  await assert.rejects(
    () => runSelfCheck(engine, [{
      ...canary,
      expected: { ...canary.expected, sunSign: (canary.expected.sunSign + 1) % 12 }
    }]),
    (error: unknown) => error instanceof Error &&
      'code' in error &&
      error.code === 'ENGINE_SELF_CHECK_FAILED'
  );
});

test('Plan A varga self-check rejects a wrong engine output', async () => {
  const engine = createPlanAEngine();
  const [canary] = PLAN_A_CANARY_FIXTURES;
  const bundle = await engine.calculate(canary.birth, canary.settings, {
    want: ['d1', 'd2', 'd3', 'd4', 'd7', 'd9', 'd10', 'd12', 'd16', 'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60'],
    signal: new AbortController().signal,
    correlationId: 'test'
  });
  assert.doesNotThrow(() => runVargaSelfCheck(bundle));
  const wrong = structuredClone(bundle);
  wrong.divisional!.d9!.grahas.sun.sign = (wrong.divisional!.d9!.grahas.sun.sign + 1) % 12;
  assert.throws(() => runVargaSelfCheck(wrong), /varga mismatch: d9/);
});
