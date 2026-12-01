import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReferenceLockedChart } from '../src/templates/kundli/reference-locked-chart.tsx';
import { defaultPageTheme } from '../src/templates/kundli/page-theme.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { adaptBiodataTheme } from '../src/templates/kundli/theme-adapter.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import { buildReferenceChartRenderModel } from '../src/templates/kundli/reference-render-model.ts';
import { SAMPLE_DETAILED, SAMPLE_MANUAL } from '../src/lib/kundli/samples.ts';
import { getKundliLayoutManifest } from '../src/templates/kundli/layout-manifest.ts';
import { D1_LAYOUT } from '../src/templates/kundli/layouts/d1.ts';
import { signOfHouse } from '../src/templates/kundli/geometry.ts';
import { NorthChart } from '../src/templates/kundli/north-chart.tsx';

const labels = kundliLabels('en');
const chartFixture = { lagna: SAMPLE_MANUAL.chart.lagna, grahas: SAMPLE_MANUAL.chart.grahas };
const props = {
  model: buildChartViewModel(SAMPLE_DETAILED, 'd1'),
  labels,
  theme: defaultPageTheme(),
  locale: 'en' as const,
  chartId: 'd1' as const
};

type RenderedPlanetLabel = {
  graha: string;
  x: number;
  y: number;
  degree: string | undefined;
};

function renderedPlanetLabels(html: string): RenderedPlanetLabel[] {
  const labels: RenderedPlanetLabel[] = [];
  const elements = /<text\b([^>]*data-planet-label="[^"]+"[^>]*)>([\s\S]*?)<\/text>/g;
  for (const match of html.matchAll(elements)) {
    const attributes = match[1];
    const content = match[2];
    const attribute = (name: string) => attributes.match(new RegExp(`${name}="([^"]+)"`))?.[1];
    const degree = content.match(/<tspan data-degree-annotation="">([^<]+)<\/tspan>/)?.[1];
    labels.push({
      graha: attribute('data-planet-label')!,
      x: Number(attribute('x')),
      y: Number(attribute('y')),
      degree
    });
  }
  return labels;
}

test('rendered planet labels use the validator-selected positions', () => {
  const html = renderToStaticMarkup(createElement(ReferenceLockedChart, props));
  const renderModel = buildReferenceChartRenderModel(props.model, labels, 'd1', adaptBiodataTheme(props.theme));
  assert.ok(renderModel);

  const expected = renderModel.placements.flatMap((placement) => placement.labels)
    .map(({ graha, x, y, degree }) => ({ graha, x, y, degree }))
    .sort((a, b) => a.graha.localeCompare(b.graha));
  const actual = renderedPlanetLabels(html)
    .sort((a, b) => a.graha.localeCompare(b.graha));

  assert.deepEqual(actual, expected);
});

test('rendered labels preserve horizontal spacing selected for a multi-planet house', () => {
  const html = renderToStaticMarkup(createElement(ReferenceLockedChart, props));
  const renderModel = buildReferenceChartRenderModel(props.model, labels, 'd1', adaptBiodataTheme(props.theme));
  assert.ok(renderModel);

  const horizontal = renderModel.placements.find((placement) =>
    placement.labels.length > 1 && placement.arrangement !== 'vertical-stack');
  assert.ok(horizontal, 'SAMPLE_DETAILED should exercise horizontal planet spacing');
  const rendered = renderedPlanetLabels(html)
    .filter((label) => horizontal.labels.some((item) => item.graha === label.graha))
    .sort((a, b) => a.x - b.x);
  assert.equal(rendered.length, horizontal.labels.length);
  assert.ok(rendered.every((label, index) =>
    index === 0 || label.x > rendered[index - 1].x));
});

test('ReferenceLockedChart renders the accessible reference SVG', () => {
  const html = renderToStaticMarkup(createElement(ReferenceLockedChart, props));
  assert.match(html, /^<svg role="img" aria-label="Kundali: Lagna Aries;/);
  assert.match(html, /viewBox="0 0 896 1200"/);
  assert.match(html, /preserveAspectRatio="xMidYMid meet"/);
  assert.match(html, />Sun<tspan[^>]*data-degree-annotation[^>]*>\s*10°<\/tspan>/);
  assert.match(html, /data-planet-label="mars"/);
  assert.equal((html.match(/<line /g) ?? []).length, 8);
  assert.equal((html.match(/<polygon /g) ?? []).length, 12);
  assert.equal((html.match(/<image /g) ?? []).length, 0);
});

test('ReferenceLockedChart consumes manifest title typography in rendered output', () => {
  const original = D1_LAYOUT.typography;
  try {
    (D1_LAYOUT as { typography?: typeof original }).typography = {
      ...original,
      titleToBody: 2
    };
    const renderModel = buildReferenceChartRenderModel(props.model, labels, 'd1', adaptBiodataTheme(props.theme));
    assert.ok(renderModel);
    const html = renderToStaticMarkup(createElement(ReferenceLockedChart, props));

    assert.match(html, new RegExp(
      `data-chart-title=""[^>]*font-size="${renderModel.typography.titlePx}"`
    ));
    assert.match(html, />Kundali<\/text>/);
  } finally {
    (D1_LAYOUT as { typography?: typeof original }).typography = original;
  }
});

test('renders every D1 and D9 sign from its house anchor for a non-zero Lagna', () => {
  for (const chartId of ['d1', 'd9'] as const) {
    const model = buildChartViewModel({
      ...SAMPLE_DETAILED,
      chart: { ...SAMPLE_DETAILED.chart, lagna: 3 }
    }, chartId);
    const html = renderToStaticMarkup(createElement(ReferenceLockedChart, {
      ...props, model, chartId
    }));
    const signs = [...html.matchAll(/data-sign-anchor="([^"]+)"[^>]*>(\d+)<\/text>/g)];
    assert.equal(signs.length, 12);
    const manifest = getKundliLayoutManifest(chartId);
    const expected = new Map(manifest.signAnchors?.map((anchor) =>
      [anchor.id, signOfHouse(anchor.house, 3) + 1]));
    for (const sign of signs) {
      assert.equal(Number(sign[2]), expected.get(sign[1]));
    }
  }
});

test('renders signs by explicit anchor houses when anchors are reordered', () => {
  const original = D1_LAYOUT.signAnchors;
  (D1_LAYOUT as { signAnchors?: typeof original }).signAnchors = [...(original ?? [])].reverse();
  try {
    const model = buildChartViewModel({
      ...SAMPLE_DETAILED,
      chart: { ...SAMPLE_DETAILED.chart, lagna: 3 }
    }, 'd1');
    const html = renderToStaticMarkup(createElement(ReferenceLockedChart, {
      ...props, model, chartId: 'd1'
    }));
    const manifest = getKundliLayoutManifest('d1');
    const expected = new Map(manifest.signAnchors?.map((anchor) =>
      [anchor.id, signOfHouse(anchor.house, 3) + 1]));
    const signs = [...html.matchAll(/data-sign-anchor="([^"]+)"[^>]*>(\d+)<\/text>/g)];

    assert.equal(signs.length, 12);
    for (const sign of signs) assert.equal(Number(sign[2]), expected.get(sign[1]));
  } finally {
    (D1_LAYOUT as { signAnchors?: typeof original }).signAnchors = original;
  }
});

test('ReferenceLockedChart renders its unavailable status', () => {
  const unavailable = {
    ...props,
    model: buildChartViewModel({ ...SAMPLE_DETAILED, chart: { ...SAMPLE_DETAILED.chart, lagna: null } }, 'd1')
  };
  const html = renderToStaticMarkup(createElement(ReferenceLockedChart, unavailable));
  assert.match(html, /^<p role="status" data-chart-unavailable="">This chart is not calculated yet\.<\/p>$/);
});

test('renders every supplied reference chart through its selected manifest', () => {
  const chartIds = ['chandra', 'surya', 'd2', 'd3', 'd7', 'd10', 'd12', 'd16',
    'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60'] as const;
  const hashes = new Set<string>();
  for (const chartId of chartIds) {
    const model = buildChartViewModel(SAMPLE_MANUAL, chartId, chartFixture);
    const manifest = getKundliLayoutManifest(chartId);
    hashes.add(manifest.sourceHash!);
    const renderModel = buildReferenceChartRenderModel(model, labels, chartId, adaptBiodataTheme(props.theme));
    assert.ok(renderModel, chartId);
    assert.equal(renderModel.houses.length, manifest.houses.length);
    assert.equal(renderModel.signAnchors.length, manifest.signAnchors?.length);
    assert.equal(renderModel.data.planets.length, 9);
    const html = renderToStaticMarkup(createElement(NorthChart, {
      model, labels, theme: props.theme, locale: 'en'
    }));
    assert.match(html, new RegExp(`data-sign-anchor="${chartId}-sign-1"`));
  }
  assert.equal(hashes.size, chartIds.length);
});

test('keeps D4 unavailable because it has no supplied reference manifest', () => {
  const model = buildChartViewModel(SAMPLE_MANUAL, 'd4', chartFixture);
  assert.equal(model.status, 'available');
  assert.throws(() => getKundliLayoutManifest('d4'), /Unknown Kundli layout manifest/);
  const html = renderToStaticMarkup(createElement(NorthChart, {
    model, labels, theme: props.theme, locale: 'en'
  }));
  assert.match(html, /data-chart-unavailable/);
});
