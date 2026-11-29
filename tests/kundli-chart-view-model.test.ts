import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_DETAILED } from '../src/lib/kundli/samples.ts';
import { CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import type { KundliChart } from '../src/lib/kundli/types.ts';

test('chart view model exposes the requested chart IDs and retains legacy D4', () => {
  assert.deepEqual(CHART_KINDS, [
    'd1', 'chandra', 'surya', 'd2', 'd3', 'd4', 'd7', 'd9', 'd10',
    'd12', 'd16', 'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60', 'dasha'
  ]);
});

test('chart view model keeps the stored D1 lagna', () => {
  const model = buildChartViewModel(SAMPLE_DETAILED, 'd1');
  assert.equal(model.status, 'available');
  assert.equal(model.referenceLagna, SAMPLE_DETAILED.chart.lagna);
  assert.deepEqual(model.grahas, SAMPLE_DETAILED.chart.grahas);
});

test('Chandra and Surya use their stored signs as reference lagnas', () => {
  const chandra = buildChartViewModel(SAMPLE_DETAILED, 'chandra');
  assert.equal(chandra.status, 'available');
  assert.equal(chandra.referenceLagna, SAMPLE_DETAILED.chart.grahas.moon.sign);
  assert.deepEqual(chandra.grahas, SAMPLE_DETAILED.chart.grahas);

  const surya = buildChartViewModel(SAMPLE_DETAILED, 'surya');
  assert.equal(surya.status, 'available');
  assert.equal(surya.referenceLagna, SAMPLE_DETAILED.chart.grahas.sun.sign);
  assert.deepEqual(surya.grahas, SAMPLE_DETAILED.chart.grahas);
});

test('future chart kinds are unavailable without their own validated data', () => {
  for (const kind of [
    'd2', 'd3', 'd4', 'd7', 'd9', 'd10', 'd12', 'd16', 'd20',
    'd24', 'd27', 'd30', 'd40', 'd45', 'd60', 'dasha'
  ] as const) {
    const model = buildChartViewModel(SAMPLE_DETAILED, kind);
    assert.equal(model.status, 'unavailable', kind);
    assert.equal(model.referenceLagna, null, kind);
    assert.equal(model.grahas, null, kind);
  }
});

test('computed charts dispatch supplied validated varga data', () => {
  const validated: KundliChart = {
    lagna: 8,
    lagnaDeg: 2.5,
    grahas: {
      ...SAMPLE_DETAILED.chart.grahas,
      sun: { sign: 3, deg: 7.25, retro: true }
    }
  };
  const computed = {
    ...SAMPLE_DETAILED,
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    chart: { ...SAMPLE_DETAILED.chart, lagnaDeg: 12 },
    report: { charts: { d9: validated } }
  };

  const model = buildChartViewModel(computed, 'd9');
  assert.equal(model.status, 'available');
  assert.equal(model.referenceLagna, 8);
  assert.deepEqual(model.grahas?.sun, validated.grahas.sun);
});

test('computed divisional charts are unavailable when validated data is absent', () => {
  const computed = {
    ...SAMPLE_DETAILED,
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    }
  };
  const model = buildChartViewModel(computed, 'd9');
  assert.equal(model.status, 'unavailable');
});

test('a supplied development fixture is the only source for a future chart', () => {
  const fixture = { ...SAMPLE_DETAILED.chart, lagna: 8 };
  const model = buildChartViewModel(SAMPLE_DETAILED, 'd9', fixture);
  assert.equal(model.status, 'available');
  assert.equal(model.referenceLagna, fixture.lagna);
  assert.deepEqual(model.grahas, fixture.grahas);
});

test('a chart fixture does not make Dasha available', () => {
  const fixture = { ...SAMPLE_DETAILED.chart, lagna: 8 };
  const model = buildChartViewModel(SAMPLE_DETAILED, 'dasha', fixture);
  assert.equal(model.status, 'unavailable');
  assert.equal(model.referenceLagna, null);
  assert.equal(model.grahas, null);
});
