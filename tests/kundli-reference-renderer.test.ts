import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReferenceLockedChart } from '../src/templates/kundli/reference-locked-chart.tsx';
import { defaultPageTheme } from '../src/templates/kundli/page-theme.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import { buildReferenceChartRenderModel } from '../src/templates/kundli/reference-render-model.ts';
import { SAMPLE_DETAILED } from '../src/lib/kundli/samples.ts';
import { signOfHouse } from '../src/templates/kundli/geometry.ts';

const labels = kundliLabels('en');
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
  const renderModel = buildReferenceChartRenderModel(props.model, labels, 'd1', props.theme);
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
  const renderModel = buildReferenceChartRenderModel(props.model, labels, 'd1', props.theme);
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
    for (const [index, sign] of signs.entries()) {
      assert.equal(Number(sign[2]), signOfHouse(index + 1, 3) + 1);
    }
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
