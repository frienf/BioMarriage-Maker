import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import { SAMPLE_DETAILED, SAMPLE_MANUAL, SAMPLE_STELLIUM } from '../src/lib/kundli/samples.ts';
import { adaptChartData } from '../src/templates/kundli/chart-data-adapter.ts';

const model = (kundli: typeof SAMPLE_MANUAL) => buildChartViewModel(kundli, 'd1');

test('adapts dynamic signs into houses without changing source values', () => {
  const source = structuredClone(SAMPLE_DETAILED);
  const result = adaptChartData(model(SAMPLE_DETAILED), kundliLabels('en'), 'd1');

  assert.equal(result.status, 'available');
  assert.equal(result.lagna?.sign, 0);
  assert.equal(result.planets.find((planet) => planet.graha === 'mars')?.degree, 5);
  assert.equal(result.planets.find((planet) => planet.graha === 'mars')?.retrograde, true);
  assert.deepEqual(result.cells[4].grahas, ['mars']);
  assert.deepEqual(SAMPLE_DETAILED, source);
});

test('groups a stellium in the same mapped house and includes Lagna', () => {
  const result = adaptChartData(model(SAMPLE_STELLIUM), kundliLabels('hi'), 'd1');

  assert.equal(result.lagna?.sign, 0);
  assert.equal(result.lagna?.label, 'मेष');
  assert.deepEqual(result.cells[4].grahas, ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus']);
  assert.equal(result.planets.length, 9);
});

test('supports manual chart data and every supported locale', () => {
  for (const locale of ['en', 'hi', 'mr'] as const) {
    const result = adaptChartData(model(SAMPLE_MANUAL), kundliLabels(locale), 'd1');
    assert.equal(result.status, 'available');
    assert.equal(result.planets.find((planet) => planet.graha === 'sun')?.sign, 0);
    assert.ok(result.planets.find((planet) => planet.graha === 'sun')?.name);
  }
});

test('returns typed diagnostics instead of inventing unavailable data', () => {
  const unavailable = buildChartViewModel(SAMPLE_MANUAL, 'dasha');
  const result = adaptChartData(unavailable, kundliLabels('en'), 'dasha');
  const noLagna = adaptChartData(
    { kind: 'd1', status: 'available', referenceLagna: null, grahas: SAMPLE_MANUAL.chart.grahas },
    kundliLabels('en'),
    'd1'
  );
  const invalid = adaptChartData(model(SAMPLE_MANUAL), kundliLabels('en'), 'not-a-chart');
  const mismatch = adaptChartData(model(SAMPLE_MANUAL), kundliLabels('hi'), 'dasha');

  assert.equal(result.status, 'unavailable');
  assert.equal(result.planets.length, 0);
  assert.equal(result.diagnostics[0].code, 'missing-grahas');
  assert.equal(noLagna.status, 'unavailable');
  assert.equal(noLagna.diagnostics[0].code, 'missing-lagna');
  assert.equal(noLagna.cells.every((cell) => cell.sign === null), true);
  assert.equal(invalid.status, 'unavailable');
  assert.equal(invalid.diagnostics[0].code, 'invalid-chart-id');
  assert.equal(invalid.diagnostics[0].message, 'This chart is not calculated yet.');
  for (const locale of ['en', 'hi', 'mr'] as const) {
    const localizedInvalid = adaptChartData(model(SAMPLE_MANUAL), kundliLabels(locale), 'not-a-chart');
    assert.equal(localizedInvalid.diagnostics[0].message, kundliLabels(locale).ui.chartUnavailable);
  }
  assert.equal(mismatch.status, 'unavailable');
  assert.equal(mismatch.planets.length, 0);
  assert.equal(mismatch.diagnostics[0].code, 'chart-kind-mismatch');
  assert.equal(mismatch.diagnostics[0].message, 'यह कुंडली अभी गणना नहीं की गई है।');
});

test('does not expose mutable source collections', () => {
  const result = adaptChartData(model(SAMPLE_MANUAL), kundliLabels('en'), 'd1');
  assert.equal(Object.isFrozen(result.cells), true);
  assert.equal(Object.isFrozen(result.cells[0]), true);
  assert.equal(Object.isFrozen(result.cells[0].grahas), true);
  assert.notEqual(result.planets, Object.values(SAMPLE_MANUAL.chart.grahas));
  assert.deepEqual(SAMPLE_MANUAL.chart.grahas.sun, { sign: 0 });
});
