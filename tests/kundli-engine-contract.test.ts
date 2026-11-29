import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EngineError,
  featureIds,
  inputHash,
  redact,
  type CalculationSettings,
  type EngineCapabilities,
  type NormalizedBirth,
  type VedicBundle,
  type VedicEngine
} from '../src/lib/kundli/engine/contract.ts';
import { createKundliOrchestrator } from '../src/lib/kundli/server/orchestrator.ts';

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

function fakeEngine(): VedicEngine {
  const engine: VedicEngine = {
    id: 'inhouse-ts-astronomy-engine',
    version: 'test-engine-1',
    capabilities: () => ({
      engine: 'inhouse-ts-astronomy-engine',
      version: 'test-engine-1',
      features: {
        d1: { state: 'available' },
        'moon-details': { state: 'gated', reason: 'not implemented' },
        nodes: { state: 'available' },
         retrograde: { state: 'gated', reason: 'not implemented' },
         d2: { state: 'gated', reason: 'not implemented' },
         d3: { state: 'gated', reason: 'not implemented' },
         d4: { state: 'gated', reason: 'not implemented' },
         d7: { state: 'gated', reason: 'not implemented' },
         d9: { state: 'gated', reason: 'not implemented' },
         d10: { state: 'gated', reason: 'not implemented' },
         d12: { state: 'gated', reason: 'not implemented' },
         d16: { state: 'gated', reason: 'not implemented' },
         d20: { state: 'gated', reason: 'not implemented' },
         d24: { state: 'gated', reason: 'not implemented' },
         d27: { state: 'gated', reason: 'not implemented' },
         d30: { state: 'gated', reason: 'not implemented' },
         d40: { state: 'gated', reason: 'not implemented' },
         d45: { state: 'gated', reason: 'not implemented' },
         d60: { state: 'gated', reason: 'not implemented' },
        panchang: { state: 'gated', reason: 'not implemented' },
        dasha: { state: 'gated', reason: 'not implemented' }
      },
      maxConcurrent: 1
    }),
    selfCheck: async () => {},
    calculate: async (receivedBirth, receivedSettings, opts): Promise<VedicBundle> => ({
      schema: 'kundli.chart.v1' as const,
      settings: receivedSettings,
      d1: {
        lagna: { sign: 0 },
        grahas: {
          sun: { sign: 0, house: 1 },
          moon: { sign: 1, house: 2 },
          mars: { sign: 2, house: 3 },
          mercury: { sign: 3, house: 4 },
          jupiter: { sign: 4, house: 5 },
          venus: { sign: 5, house: 6 },
          saturn: { sign: 6, house: 7 },
          rahu: { sign: 7, house: 8 },
          ketu: { sign: 1, house: 2 }
        }
      },
      flags: [],
      receivedBirth,
      receivedOpts: opts
    } as unknown as VedicBundle),
  };
  return engine;
}

test('inputHash is stable for the canonical normalized input', () => {
  assert.equal(
    inputHash(birth, settings),
    inputHash({ ...birth, localDate: 'ignored', localTime: null }, settings)
  );
  assert.match(inputHash(birth, settings), /^[a-f0-9]{64}$/);
});

test('redact removes personal labels, times and coordinates recursively', () => {
  const safe = redact({
    name: 'Person',
    birth: {
      localTime: '12:00',
      place: { label: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    settings
  });

  assert.equal(JSON.stringify(safe).includes('Person'), false);
  assert.equal(JSON.stringify(safe).includes('Mumbai'), false);
  assert.equal(JSON.stringify(safe).includes('19.076'), false);
  assert.equal(JSON.stringify(safe).includes('12:00'), false);
  assert.deepEqual(safe.settings, settings);
});

test('orchestrator adds provenance and availability without logging birth details', async () => {
  const received: unknown[] = [];
  const engine = fakeEngine();
  const originalCalculate = engine.calculate;
  engine.calculate = async (...args) => {
    received.push(args);
    return originalCalculate(...args);
  };

  const result = await createKundliOrchestrator(engine, {
    now: () => new Date('2026-11-22T00:00:00.000Z'),
    id: () => 'bundle-id',
    correlationId: () => 'correlation-id'
  }).calculate({ birth, settings, want: ['d1', 'nodes'] });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.provenance.authority, engine.id);
  assert.equal(result.value.provenance.bundleId, 'bundle-id');
  assert.equal(result.value.provenance.correlationId, 'correlation-id');
  assert.equal(result.value.provenance.calculatedAt, '2026-11-22T00:00:00.000Z');
  assert.equal(result.value.availability.d1.state, 'available');
  assert.equal(result.value.availability.d9.state, 'gated');
  assert.deepEqual(
    Object.keys(result.value.availability).sort(),
    [...featureIds()].sort()
  );
  assert.equal('receivedBirth' in result.value, false);
  assert.equal('receivedOpts' in result.value, false);
  assert.equal(received.length, 1);
});

test('orchestrator forwards an explicit trusted Dasha reference instant', async () => {
  const received: unknown[] = [];
  const engine = fakeEngine();
  const originalCalculate = engine.calculate;
  engine.calculate = async (...args) => {
    received.push(args);
    return originalCalculate(...args);
  };

  const referenceInstant = '2026-01-01T00:00:00.000Z';
  const result = await createKundliOrchestrator(engine).calculate({
    birth,
    settings,
    want: ['d1'],
    referenceInstant
  });

  assert.equal(result.ok, true);
  assert.equal((received[0] as unknown[])[2] &&
    ((received[0] as unknown[])[2] as { referenceInstant?: string }).referenceInstant,
  referenceInstant);
});

test('orchestrator gates requested features when the engine returns no payload', async () => {
  const engine = fakeEngine();
  const originalCapabilities = engine.capabilities;
  engine.capabilities = () => ({
    ...originalCapabilities(),
    features: {
      ...originalCapabilities().features,
      d9: { state: 'available' }
    }
  });

  const result = await createKundliOrchestrator(engine).calculate({
    birth,
    settings,
    want: ['d1', 'd9']
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value.availability.d1, { state: 'available' });
    assert.deepEqual(result.value.availability.d9, { state: 'gated', reason: 'ENGINE_BAD_OUTPUT' });
  }
});

test('orchestrator converts unexpected engine failures to a safe EngineError', async () => {
  const engine = fakeEngine();
  engine.calculate = async () => {
    throw new Error('birth=1990-06-15T12:00 Mumbai 19.076,72.8777');
  };

  const result = await createKundliOrchestrator(engine, {
    correlationId: () => 'correlation-id'
  }).calculate({ birth, settings, want: ['d1'] });

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.error.code, 'ENGINE_BAD_OUTPUT');
  assert.equal(result.error.retryable, false);
  assert.equal(result.error.correlationId, 'correlation-id');
  assert.equal(result.error.message.includes('Mumbai'), false);
});

test('orchestrator sanitizes EngineError messages and correlation ids', async () => {
  const engine = fakeEngine();
  engine.calculate = async () => {
    throw new EngineError('ENGINE_UNAVAILABLE', true, 'attacker-controlled-id', 'Mumbai 19.076');
  };

  const result = await createKundliOrchestrator(engine, {
    correlationId: () => 'correlation-id'
  }).calculate({ birth, settings, want: ['d1'] });

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.error.code, 'ENGINE_UNAVAILABLE');
  assert.equal(result.error.retryable, true);
  assert.equal(result.error.correlationId, 'correlation-id');
  assert.equal(result.error.message, 'The chart engine is unavailable.');
  assert.equal(result.error.message.includes('Mumbai'), false);
});

test('orchestrator rejects malformed bundles and capabilities', async () => {
  const malformedBundle = fakeEngine();
  malformedBundle.calculate = async () => ({
    schema: 'kundli.chart.v1',
    settings,
    d1: { lagna: null, grahas: {} },
    flags: []
  } as unknown as VedicBundle);
  const malformedResult = await createKundliOrchestrator(malformedBundle).calculate({ birth, settings, want: ['d1'] });
  assert.equal(malformedResult.ok, false);
  if (!malformedResult.ok) assert.equal(malformedResult.error.code, 'ENGINE_BAD_OUTPUT');

  const malformedCapabilities = fakeEngine();
  const originalCapabilities = malformedCapabilities.capabilities;
  malformedCapabilities.capabilities = () => ({
    ...originalCapabilities(),
    features: { d1: { state: 'available' } }
  } as unknown as EngineCapabilities);
  const capabilityResult = await createKundliOrchestrator(malformedCapabilities).calculate({ birth, settings, want: ['d1'] });
  assert.equal(capabilityResult.ok, false);
  if (!capabilityResult.ok) assert.equal(capabilityResult.error.code, 'ENGINE_BAD_OUTPUT');
});

test('orchestrator rejects nested engine fields instead of returning them', async () => {
  const engine = fakeEngine();
  const originalCalculate = engine.calculate;
  engine.calculate = async (...args) => {
    const bundle = await originalCalculate(...args);
    return {
      ...bundle,
      settings: { ...bundle.settings, leakedBirth: '1990-06-15 Mumbai' },
      d1: {
        ...bundle.d1,
        grahas: {
          ...bundle.d1.grahas,
          sun: { ...bundle.d1.grahas.sun, secretBirth: '12:00' }
        }
      }
    } as unknown as VedicBundle;
  };

  const result = await createKundliOrchestrator(engine).calculate({ birth, settings, want: ['d1'] });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.error.code, 'ENGINE_BAD_OUTPUT');
});

test('orchestrator validates request feature ids and exact settings', async () => {
  const invalidFeature = await createKundliOrchestrator(fakeEngine()).calculate({
    birth,
    settings,
    want: ['d1', 'not-a-feature'] as never
  });
  assert.equal(invalidFeature.ok, false);
  if (!invalidFeature.ok) assert.equal(invalidFeature.error.code, 'INPUT_INVALID');

  const invalidSettings = await createKundliOrchestrator(fakeEngine()).calculate({
    birth,
    settings: { ...settings, rulesetVersion: undefined } as never,
    want: ['d1']
  });
  assert.equal(invalidSettings.ok, false);
  if (!invalidSettings.ok) assert.equal(invalidSettings.error.code, 'INPUT_INVALID');

  const mismatchedEngine = fakeEngine();
  const originalCalculate = mismatchedEngine.calculate;
  mismatchedEngine.calculate = async (...args) => ({
    ...(await originalCalculate(...args)),
    settings: { ...settings, rulesetVersion: 'different-rules' }
  });
  const mismatched = await createKundliOrchestrator(mismatchedEngine).calculate({ birth, settings, want: ['d1'] });
  assert.equal(mismatched.ok, false);
  if (!mismatched.ok) assert.equal(mismatched.error.code, 'ENGINE_BAD_OUTPUT');
});

test('orchestrator returns INPUT_INVALID for null and impossible dates', async () => {
  const orchestrator = createKundliOrchestrator(fakeEngine(), {
    correlationId: () => 'correlation-id'
  });
  const nullRequest = await orchestrator.calculate(null as never);
  assert.equal(nullRequest.ok, false);
  if (!nullRequest.ok) assert.equal(nullRequest.error.code, 'INPUT_INVALID');

  const impossibleDate = await orchestrator.calculate({
    birth: { ...birth, localDate: '2021-02-31' },
    settings,
    want: ['d1']
  });
  assert.equal(impossibleDate.ok, false);
  if (!impossibleDate.ok) assert.equal(impossibleDate.error.code, 'INPUT_INVALID');
});

test('orchestrator maps cancellation during calculation to ENGINE_TIMEOUT', async () => {
  const controller = new AbortController();
  const engine = fakeEngine();
  engine.calculate = async () => {
    controller.abort();
    throw Object.assign(new Error('aborted'), { name: 'AbortError' });
  };

  const result = await createKundliOrchestrator(engine, {
    correlationId: () => 'correlation-id'
  }).calculate({ birth, settings, want: ['d1'], signal: controller.signal });

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.error.code, 'ENGINE_TIMEOUT');
  assert.equal(result.error.retryable, true);
});

test('EngineError retains a safe public code and correlation id', () => {
  const error = new EngineError('INPUT_INVALID', false, 'correlation-id', 'Invalid calculation input.');
  assert.equal(error.name, 'EngineError');
  assert.equal(error.code, 'INPUT_INVALID');
  assert.equal(error.retryable, false);
  assert.equal(error.correlationId, 'correlation-id');
});

test('order verification fails closed for calculated charts', async () => {
  const result = await createKundliOrchestrator(fakeEngine(), {
    correlationId: () => 'correlation-id'
  }).calculate({ birth, settings, want: ['d1'] });
  assert.equal(result.ok, true);
  if (!result.ok) return;

  const verification = await createKundliOrchestrator(fakeEngine()).verifyForOrder({
    style: 'north',
    chart: result.value
  });

  assert.equal(verification.ok, false);
  if (verification.ok) return;
  assert.equal(verification.error.code, 'INPUT_INVALID');
});

test('order verification validates manual charts and accepts a valid one', async () => {
  const result = await createKundliOrchestrator(fakeEngine(), {
    correlationId: () => 'correlation-id'
  }).calculate({ birth, settings, want: ['d1'] });
  assert.equal(result.ok, true);
  if (!result.ok) return;

  const manualChart = {
    ...result.value,
    provenance: { ...result.value.provenance, authority: 'user-supplied' as const }
  };
  const valid = await createKundliOrchestrator(fakeEngine()).verifyForOrder({
    style: 'north',
    chart: manualChart
  });
  assert.equal(valid.ok, true);

  const malformed = await createKundliOrchestrator(fakeEngine()).verifyForOrder(null as never);
  assert.equal(malformed.ok, false);
  if (!malformed.ok) assert.equal(malformed.error.code, 'INPUT_INVALID');

  const nullProvenance = await createKundliOrchestrator(fakeEngine()).verifyForOrder({
    style: 'north',
    chart: { provenance: null }
  } as never);
  assert.equal(nullProvenance.ok, false);
  if (!nullProvenance.ok) assert.equal(nullProvenance.error.code, 'INPUT_INVALID');

  const inconsistent = {
    ...manualChart,
    d1: {
      ...manualChart.d1,
      grahas: { ...manualChart.d1.grahas, ketu: { ...manualChart.d1.grahas.ketu, sign: 2 } }
    }
  };
  const invalid = await createKundliOrchestrator(fakeEngine()).verifyForOrder({
    style: 'north',
    chart: inconsistent
  });
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.equal(invalid.error.code, 'INPUT_INVALID');

  const inconsistentDegrees = {
    ...manualChart,
    d1: {
      ...manualChart.d1,
      grahas: {
        ...manualChart.d1.grahas,
        rahu: { ...manualChart.d1.grahas.rahu, degInSign: 1 },
        ketu: { ...manualChart.d1.grahas.ketu, degInSign: 2 }
      }
    }
  };
  const invalidDegrees = await createKundliOrchestrator(fakeEngine()).verifyForOrder({
    style: 'north',
    chart: inconsistentDegrees
  });
  assert.equal(invalidDegrees.ok, false);
  if (!invalidDegrees.ok) assert.equal(invalidDegrees.error.code, 'INPUT_INVALID');
});
