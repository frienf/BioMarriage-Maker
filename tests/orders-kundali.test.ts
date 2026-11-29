import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_DETAILED, SAMPLE_MANUAL } from '../src/lib/kundli/samples.ts';
import { validateKundaliForOrder, verifyKundaliForOrder } from '../src/lib/kundli/order-check.ts';
import { createPlanAEngine } from '../src/lib/kundli/engine/ts/engine.ts';
import { createKundliOrchestrator } from '../src/lib/kundli/server/orchestrator.ts';
import { toComputedKundli } from '../src/lib/kundli/client/chart.ts';
import { localToUtc } from '../src/lib/kundli/engine/ts/tz.ts';
import type { Kundli } from '../src/lib/kundli/types.ts';

async function computedSample(): Promise<Kundli> {
  const birth = {
    date: '1990-06-15',
    time: '12:00',
    zone: 'Asia/Kolkata',
    place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
  };
  const utc = localToUtc(birth.date, birth.time, birth.zone);
  const result = await createKundliOrchestrator(createPlanAEngine()).calculate({
    birth: {
      localDate: birth.date,
      localTime: birth.time,
      utcInstant: utc.utcInstant,
      utcOffsetMinutes: utc.offsetMinutes,
      latE4: 190760,
      lonE4: 728777,
      precision: { kind: 'exact' }
    },
    settings: {
      ayanamsa: 'lahiri',
      houseSystem: 'whole-sign',
      nodeConvention: 'mean',
      topocentric: false,
      rulesetVersion: 'kundli-rules-1'
    },
    want: ['d1'],
    correlationId: 'order-test'
  });
  if (!result.ok) throw result.error;
  return toComputedKundli(result.value, birth, 'north');
}

test('a valid manual chart gives no order issues', () => {
  assert.deepEqual(validateKundaliForOrder(SAMPLE_MANUAL), []);
});

test('a computed chart without birth gives an issue', () => {
  const computed = { ...SAMPLE_DETAILED, mode: 'computed' as const } as unknown as Kundli;
  const issues = validateKundaliForOrder(computed);
  assert.ok(issues.some((issue) => issue.field === 'birth'));
});

test('a chart whose Ketu is not opposite Rahu gives an issue', () => {
  const invalid = {
    ...SAMPLE_MANUAL,
    chart: {
      ...SAMPLE_MANUAL.chart,
      grahas: { ...SAMPLE_MANUAL.chart.grahas, ketu: { ...SAMPLE_MANUAL.chart.grahas.ketu, sign: 4 } }
    }
  };
  assert.ok(validateKundaliForOrder(invalid).some((issue) => issue.field === 'chart.grahas.ketu'));
});

test('a place name with an unsupported glyph names the place field', () => {
  const kundli = {
    ...SAMPLE_MANUAL,
    birth: {
      date: '1998-04-12',
      time: null,
      zone: 'Asia/Kolkata',
      place: { name: '東京', lat: 35.6762, lon: 139.6503 }
    }
  };
  const issues = validateKundaliForOrder(kundli);
  assert.ok(issues.some((issue) =>
    issue.field === 'birth.place.name' && issue.message.includes('東') && issue.message.includes('京')
  ));
});

test('order verification rejects forged computed placements', async () => {
  const computed = await computedSample();
  const forged = {
    ...computed,
    chart: {
      ...computed.chart,
      grahas: {
        ...computed.chart.grahas,
        sun: { sign: (computed.chart.grahas.sun.sign + 1) % 12 }
      }
    }
  };
  const issues = await verifyKundaliForOrder(forged);
  assert.ok(issues.some((issue) => issue.code === 'kundali-stale'));
});

test('order verification rejects forged Dasha metadata', async () => {
  const computed = await computedSample();
  if (computed.mode !== 'computed') throw new Error('expected computed sample');
  const forged = structuredClone(computed);
  forged.report.dashaMetadata = {
    system: 'vimshottari',
    yearLengthDays: 365.2425,
    birthInstant: '1990-06-15T06:30:00.000Z',
    referenceInstant: '2099-01-01T00:00:00.000Z'
  };
  const issues = await verifyKundaliForOrder(forged);
  assert.ok(issues.some((issue) => issue.code === 'kundali-stale'));
});

test('order verification accepts a computed chart from the production engine', async () => {
  assert.deepEqual(await verifyKundaliForOrder(await computedSample()), []);
});
