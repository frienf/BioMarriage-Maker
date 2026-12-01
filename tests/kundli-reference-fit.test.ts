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
import { D9_LAYOUT } from '../src/templates/kundli/layouts/d9.ts';
import { D2_LAYOUT } from '../src/templates/kundli/layouts/d2.ts';
import { validateChartFit } from '../src/templates/kundli/chart-fit-validator.ts';
import { buildReferenceChartRenderModel, type RenderLabel } from '../src/templates/kundli/reference-render-model.ts';
import { getKundliLayoutManifest } from '../src/templates/kundli/layout-manifest.ts';

const model = (kundli: typeof SAMPLE_MANUAL) => buildChartViewModel(kundli, 'd1');
const chartFixture = { lagna: SAMPLE_MANUAL.chart.lagna, grahas: SAMPLE_MANUAL.chart.grahas };
const chartIds = ['chandra', 'surya', 'd2', 'd3', 'd7', 'd10', 'd12', 'd16',
  'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60'] as const;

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

test('adapts theme appearance without crossing the D1 manifest boundary', () => {
  const themes = [
    defaultPageTheme(),
    pageThemeFor(TEMPLATES.find((template) => template.slug === 'akash')!)
  ];
  const layoutBefore = structuredClone(D1_LAYOUT);
  const tokens = themes.map(adaptBiodataTheme);

  assert.notEqual(tokens[0].ink, tokens[1].ink);
  assert.notEqual(tokens[0].accent, tokens[1].accent);
  assert.notEqual(tokens[0].rule, tokens[1].rule);
  assert.notEqual(tokens[0].fontDisplay, tokens[1].fontDisplay);
  assert.notEqual(tokens[0].fontBody, tokens[1].fontBody);
  assert.notDeepEqual(tokens[0], tokens[1]);
  assert.deepEqual(Object.keys(tokens[0]).sort(), [
    'accent',
    'fontBody',
    'fontDisplay',
    'fontDisplayWeight',
    'ink',
    'paper',
    'rule'
  ]);
  assert.deepEqual(Object.keys(tokens[1]).sort(), Object.keys(tokens[0]).sort());
  assert.deepEqual(D1_LAYOUT, layoutBefore);
});

test('all supplied manifests keep normalized geometry theme-invariant', () => {
  const alternate = adaptBiodataTheme(pageThemeFor(TEMPLATES.find((template) => template.slug === 'akash')!));
  for (const chartId of chartIds) {
    const chart = buildChartViewModel(SAMPLE_MANUAL, chartId, chartFixture);
    const first = buildReferenceChartRenderModel(chart, kundliLabels('en'), chartId, adaptBiodataTheme(defaultPageTheme()));
    const second = buildReferenceChartRenderModel(chart, kundliLabels('en'), chartId, alternate);
    assert.ok(first, chartId);
    assert.ok(second, chartId);
    assert.deepEqual(first?.houses, second?.houses);
    assert.deepEqual(first?.signAnchors, second?.signAnchors);
    assert.deepEqual(first?.lagnaAnchor, second?.lagnaAnchor);
    assert.deepEqual(first?.placements, second?.placements);
    assert.deepEqual(first?.typography, second?.typography);
    assert.deepEqual(first?.table, second?.table);
    assert.equal(first?.chartId, chartId);
    assert.equal(first?.sourceHash, getKundliLayoutManifest(chartId).sourceHash);
    assert.equal(first?.data.planets.length, 9);
    assert.equal(getKundliLayoutManifest(chartId).sourceHash?.length, 64);
  }
});

test('keeps batch-2 boundary and collision validation strict', () => {
  const data = fitData(2, ['Sun'], 'd2');
  const outside = validateChartFit({
    ...D2_LAYOUT,
    placementRegions: D2_LAYOUT.placementRegions?.map((region) =>
      region.house === 2 ? { ...region, bounds: { measured: true, x: .45, y: .45, width: .05, height: .02 } } : region)
  }, data, { placements: [{ house: 2, labels: ['Sun'] }], fontPx: 1 });
  assert.equal(outside.ok, false);
  assert.ok(outside.diagnostics.some((item) => item.reason === 'outside-house'));

  const collision = validateChartFit({
    ...D2_LAYOUT,
    signAnchors: D2_LAYOUT.signAnchors?.map((anchor) =>
      anchor.house === 2 ? { ...anchor, labelBounds: { measured: true, x: 0, y: 0, width: 1, height: 1 } } : anchor)
  }, data, { placements: [{ house: 2, labels: ['Sun'], arrangement: 'vertical-stack' }], fontPx: 14 });
  assert.equal(collision.ok, false);
  assert.ok(collision.diagnostics.some((item) => item.reason === 'sign-overlap'));
});

test('retains every adapted graha identity and degree in the render model', () => {
  for (const chartId of chartIds) {
    const data = adaptChartData(buildChartViewModel(SAMPLE_DETAILED, chartId, chartFixture), kundliLabels('en'), chartId);
    const render = buildReferenceChartRenderModel(
      buildChartViewModel(SAMPLE_DETAILED, chartId, chartFixture),
      kundliLabels('en'), chartId, adaptBiodataTheme(defaultPageTheme())
    );
    assert.ok(render, chartId);
    const renderModel = render!;
    for (const planet of data.planets) {
      const label: RenderLabel | undefined = renderModel.placements.flatMap((placement) => placement.labels)
        .find((item) => item.graha === planet.graha);
      assert.ok(label, `${chartId}:${planet.graha}`);
      assert.equal(label!.text, planet.name);
      assert.equal(label!.degree, planet.degree === undefined ? undefined : ` ${planet.degree}°`);
    }
  }
});

const fitData = (house = 1, labels = ['Sun'], chartId = 'd1') => ({
  chartId,
  status: 'available' as const,
  lagna: { sign: 0, label: 'Aries' },
  cells: Array.from({ length: 12 }, (_, index) => ({
    house: index + 1, sign: 0, signLabel: 'Aries',
    grahas: index + 1 === house ? ['sun'] as const : [] as const
  })),
  planets: labels.map((name, index) => ({
    graha: ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'][index] as
      'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'rahu' | 'ketu',
    name, abbr: name, sign: 0, signLabel: 'Aries', house, retrograde: false
  })),
  diagnostics: []
});

const outsideHouseManifest = {
  ...D1_LAYOUT,
  placementRegions: D1_LAYOUT.placementRegions?.map((region) =>
    region.house === 2
      ? {
          ...region,
          bounds: { measured: true, x: .4, y: .4, width: .1, height: .05 }
        }
      : region)
};

test('reports boundary, collision, missing-planet, anchor, and aspect failures', () => {
  const bad = validateChartFit(D1_LAYOUT, fitData(), {
    placements: [{ house: 2, labels: ['Sun'], box: { x: 0, y: 0, width: .5, height: .2 } }],
    expectedPlanets: ['sun', 'moon'],
    aspectRatio: 1,
    anchors: { 'd1-lagna': { x: 0, y: 0 } }
  });
  assert.equal(bad.ok, false);
  for (const reason of ['missing-planet', 'anchor-drift', 'aspect-ratio']) {
    assert.ok(bad.diagnostics.some((diagnostic) => diagnostic.reason === reason));
  }
  for (const diagnostic of bad.diagnostics) {
    assert.equal(diagnostic.chartId, 'd1');
    assert.ok(diagnostic.house === 'global' || typeof diagnostic.house === 'number');
    assert.ok(Array.isArray(diagnostic.labels));
    assert.equal(typeof diagnostic.reason, 'string');
  }
});

test('rejects anchor drift beyond the manifest value without caller tolerance', () => {
  const result = validateChartFit(D1_LAYOUT, fitData(), {
    anchors: { 'd1-lagna': { x: .506, y: .22 } },
    anchorTolerance: 1
  } as never);

  assert.equal(result.ok, false);
  assert.ok(result.diagnostics.some((item) => item.reason === 'anchor-drift'));
});

test('reports sign/label and label/label overlap without dropping labels', () => {
  const result = validateChartFit(D1_LAYOUT, fitData(1, ['Sun', 'Moon']), {
    placements: [
      { house: 1, labels: ['Sun'], box: { x: .43, y: .44, width: .12, height: .08 } },
      { house: 1, labels: ['Moon'], box: { x: .44, y: .44, width: .12, height: .08 } }
    ]
  });
  assert.equal(result.ok, false);
  assert.ok(result.diagnostics.some((diagnostic) => diagnostic.reason === 'label-overlap'));
  assert.deepEqual(result.labels, ['Sun', 'Moon']);
});

test('accepts dense fixtures for both reference manifests using bounded arrangements', () => {
  for (const manifest of [D1_LAYOUT, D9_LAYOUT]) {
    const result = validateChartFit(manifest, fitData(2, ['Sun', 'Moon', 'Mars'], manifest.id), {
      placements: [{ house: 4, labels: ['Sun', 'Moon', 'Mars'],
        box: { x: .30, y: .48, width: .10, height: .03 } }],
      fontPx: 6
    });
    assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  }
});

test('D9 resolves dense diamond-house labels to vertical stacks', () => {
  const result = validateChartFit(D9_LAYOUT, fitData(1, ['Sun', 'Moon', 'Mars'], 'd9'), {
    placements: [{ house: 1, labels: ['Sun', 'Moon', 'Mars'] }],
    fontPx: 6
  });
  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
  if (result.ok) {
    assert.equal(result.placements[0].arrangement, 'vertical-stack');
    assert.equal(new Set(result.placements[0].positions.map((position) => position.x)).size, 1);
    assert.ok(result.placements[0].positions[0].y < result.placements[0].positions[1].y);
  }
});

test('uses perimeter sign bounds for collision while allowing a central placement', () => {
  const perimeterManifest = {
    ...D1_LAYOUT,
    signAnchors: D1_LAYOUT.signAnchors?.map((anchor) => anchor.house === 2
      ? { ...anchor, labelBounds: D1_LAYOUT.houses[1].labelBounds } : anchor)
  };
  const perimeter = validateChartFit(perimeterManifest, fitData(2), {
    placements: [{ house: 2, labels: ['Sun'], arrangement: 'reference' }],
    fontPx: 14
  });
  assert.equal(perimeter.ok, false);
  assert.ok(perimeter.diagnostics.some((item) => item.reason === 'sign-overlap'));

  const central = validateChartFit(D1_LAYOUT, fitData(1), {
    placements: [{ house: 1, labels: ['Sun'], arrangement: 'reference' }],
    fontPx: 14
  });
  assert.equal(central.ok, true, JSON.stringify(central.diagnostics));
});

test('checks a placement against sign bounds from every house', () => {
  const crossHouseManifest = {
    ...D1_LAYOUT,
    signAnchors: D1_LAYOUT.signAnchors?.map((anchor) => anchor.house === 2
      ? { ...anchor, labelBounds: D1_LAYOUT.houses[3].labelBounds } : anchor)
  };
  const result = validateChartFit(crossHouseManifest, fitData(4), {
    placements: [{ house: 4, labels: ['Sun'], arrangement: 'reference' }],
    fontPx: 14
  });

  assert.equal(result.ok, false);
  assert.ok(result.diagnostics.some((item) => item.reason === 'sign-overlap'));
});

test('accepts a placement that does not overlap any sign bounds', () => {
  const result = validateChartFit(D1_LAYOUT, fitData(1), {
    placements: [{ house: 1, labels: ['Sun'], arrangement: 'reference' }],
    fontPx: 14
  });

  assert.equal(result.ok, true, JSON.stringify(result.diagnostics));
});

test('rejects missing or unlisted manifest arrangements', () => {
  const bounds = D1_LAYOUT.houses[1].labelBounds;
  assert.ok(bounds?.measured);
  const missing = validateChartFit({ ...D1_LAYOUT, placementRegions: [{ id: 'house-2', house: 2, bounds }] },
    fitData(2), { placements: [{ house: 2, labels: ['Sun'], box: { x: 0, y: 0, width: .1, height: .1 } }] });
  assert.ok(missing.diagnostics.some((item) => item.reason === 'manifest-missing-arrangements'));

  const listed = validateChartFit({
    ...D1_LAYOUT,
    placementRegions: [{ id: 'house-2', house: 2, bounds, arrangements: ['reference'] }]
  }, fitData(2), {
    placements: [{ house: 2, labels: ['Sun'], arrangement: 'vertical-stack',
      box: { x: 0, y: 0, width: .1, height: .1 } }]
  });
  assert.ok(listed.diagnostics.some((item) => item.reason === 'arrangement-not-listed'));
});

test('requires a manifest region and ignores caller geometry', () => {
  const placement = { house: 2, labels: ['Sun'], box: { x: 0, y: 0, width: .5, height: .5 } };
  const missing = validateChartFit({ ...D1_LAYOUT, placementRegions: [] }, fitData(2), { placements: [placement] });
  assert.ok(missing.diagnostics.some((item) => item.reason === 'manifest-missing-placement-region'));

  const valid = validateChartFit(D1_LAYOUT, fitData(2), { placements: [placement] });
  assert.equal(valid.diagnostics.some((item) => item.reason === 'outside-house'), false);
  assert.equal(valid.diagnostics.some((item) => item.reason === 'label-overlap'), false);
});

test('uses only the requested listed arrangement and keeps candidates in the region and house', () => {
  const mismatch = validateChartFit(D1_LAYOUT, fitData(2), {
    placements: [{ house: 2, labels: ['Sun'], arrangement: 'vertical-stack', box: { x: 0, y: 0, width: .1, height: .1 } }]
  });
  assert.equal(mismatch.diagnostics.some((item) => item.reason === 'arrangement-not-listed'), false);

  const unlisted = validateChartFit({
    ...D1_LAYOUT,
    placementRegions: D1_LAYOUT.placementRegions?.map((region) =>
      region.house === 2 ? { ...region, arrangements: ['reference'] } : region)
  }, fitData(2), {
    placements: [{ house: 2, labels: ['Sun'], arrangement: 'vertical-stack', box: { x: 0, y: 0, width: .1, height: .1 } }]
  });
  assert.ok(unlisted.diagnostics.some((item) => item.reason === 'arrangement-not-listed'));

  const contained = validateChartFit(D1_LAYOUT, fitData(2), {
    placements: [{ house: 2, labels: ['Sun'], box: { x: 0, y: 0, width: .1, height: .1 } }]
  });
  assert.equal(contained.diagnostics.some((item) => item.reason === 'outside-house'), false);
  assert.equal(contained.diagnostics.some((item) => item.reason === 'region-overflow'), false);
});

test('rejects a manifest placement region whose candidate is outside its house polygon', () => {
  const result = validateChartFit(outsideHouseManifest, fitData(2), {
    placements: [{ house: 2, labels: ['Sun'], box: { x: .1, y: .1, width: .01, height: .01 } }]
  });
  const diagnostic = result.diagnostics.find((item) => item.reason === 'outside-house');

  assert.equal(result.ok, false);
  assert.deepEqual(diagnostic, {
    chartId: 'd1',
    house: 2,
    labels: ['Sun'],
    reason: 'outside-house'
  });
});

test('tries later listed arrangements after polygon containment failure', () => {
  const manifest = {
    ...D1_LAYOUT,
    houses: D1_LAYOUT.houses.map((house, index) => index === 1
      ? { ...house, points: [{ x: .05, y: .02 }, { x: .15, y: .02 },
        { x: .15, y: .08 }, { x: .05, y: .08 }] }
      : house),
    placementRegions: D1_LAYOUT.placementRegions?.map((region) => region.house === 2
      ? { ...region, bounds: { measured: true, x: 0, y: 0, width: .2, height: .1 } }
      : region)
  };
  const result = validateChartFit(manifest, fitData(2, ['Sun', 'Moon', 'Mars']), {
    placements: [{ house: 2, labels: ['Sun', 'Moon', 'Mars'] }]
  });

  assert.equal(result.diagnostics.some((item) => item.reason === 'outside-house'), false);
  assert.equal(result.diagnostics.some((item) => item.reason === 'region-overflow'), false);
  assert.equal(result.ok, true);
});
