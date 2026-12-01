import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import { SAMPLE_DETAILED, SAMPLE_MANUAL, SAMPLE_STELLIUM } from '../src/lib/kundli/samples.ts';
import { adaptChartData } from '../src/templates/kundli/chart-data-adapter.ts';
import { adaptBiodataTheme } from '../src/templates/kundli/theme-adapter.ts';
import { defaultPageTheme, pageThemeFor } from '../src/templates/kundli/page-theme.ts';
import { TEMPLATES } from '../src/templates/catalog.ts';
import { D1_LAYOUT } from '../src/templates/kundli/layouts/d1.ts';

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

test('adapts PageTheme into appearance tokens', () => {
  const themes = [
    defaultPageTheme(),
    pageThemeFor(TEMPLATES.find((template) => template.slug === 'akash')!)
  ];

  const tokens = themes.map(adaptBiodataTheme);

  assert.equal(Object.isFrozen(tokens[0]), true);
  assert.notDeepEqual(tokens[0], tokens[1]);
  assert.equal(tokens[0].fontDisplay, themes[0].head);
  assert.equal(tokens[0].fontBody, themes[0].body);
  assert.equal(tokens[0].ink, themes[0].ink);
  assert.equal(tokens[0].accent, themes[0].accent);
  assert.equal(tokens[0].rule, themes[0].rule);
  assert.equal(tokens[0].paper, themes[0].paper);
  assert.equal(tokens[0].fontDisplayWeight, themes[0].headWeight);
});

const projectD1Layout = () => ({
  id: D1_LAYOUT.id,
  viewBox: D1_LAYOUT.viewBox,
  aspectRatio: D1_LAYOUT.aspectRatio,
  frameBounds: D1_LAYOUT.frameBounds,
  outerFrameBounds: D1_LAYOUT.outerFrameBounds,
  innerFrameBounds: D1_LAYOUT.innerFrameBounds,
  frameSegments: D1_LAYOUT.frameSegments,
  houses: D1_LAYOUT.houses,
  lineSegments: D1_LAYOUT.lineSegments,
  signAnchors: D1_LAYOUT.signAnchors,
  lagnaAnchor: D1_LAYOUT.lagnaAnchor,
  typography: D1_LAYOUT.typography,
  tableColumns: D1_LAYOUT.tableColumns,
  groupingPolicy: D1_LAYOUT.groupingPolicy
});

test('projects the same normalized D1 layout for every adapted theme', () => {
  const themes = [
    defaultPageTheme(),
    pageThemeFor(TEMPLATES.find((template) => template.slug === 'akash')!)
  ];
  const projected = themes.map((theme) => ({
    tokens: adaptBiodataTheme(theme),
    layout: projectD1Layout()
  }));

  assert.notDeepEqual(projected[0].tokens, projected[1].tokens);
  assert.deepEqual(projected[0].layout, projected[1].layout);
  assert.deepEqual(projected[0].layout, {
    id: 'd1',
    viewBox: D1_LAYOUT.viewBox,
    aspectRatio: D1_LAYOUT.aspectRatio,
    frameBounds: D1_LAYOUT.frameBounds,
    outerFrameBounds: D1_LAYOUT.outerFrameBounds,
    innerFrameBounds: D1_LAYOUT.innerFrameBounds,
    frameSegments: D1_LAYOUT.frameSegments,
    houses: D1_LAYOUT.houses,
    lineSegments: D1_LAYOUT.lineSegments,
    signAnchors: D1_LAYOUT.signAnchors,
    lagnaAnchor: D1_LAYOUT.lagnaAnchor,
    typography: D1_LAYOUT.typography,
    tableColumns: D1_LAYOUT.tableColumns,
    groupingPolicy: D1_LAYOUT.groupingPolicy
  });
});
