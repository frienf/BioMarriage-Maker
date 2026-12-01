import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReferenceLockedChart } from '../src/templates/kundli/reference-locked-chart.tsx';
import { defaultPageTheme } from '../src/templates/kundli/page-theme.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import { SAMPLE_DETAILED } from '../src/lib/kundli/samples.ts';

const labels = kundliLabels('en');
const props = {
  model: buildChartViewModel(SAMPLE_DETAILED, 'd1'),
  labels,
  theme: defaultPageTheme(),
  locale: 'en' as const,
  chartId: 'd1' as const
};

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

test('ReferenceLockedChart renders its unavailable status', () => {
  const unavailable = {
    ...props,
    model: buildChartViewModel({ ...SAMPLE_DETAILED, chart: { ...SAMPLE_DETAILED.chart, lagna: null } }, 'd1')
  };
  const html = renderToStaticMarkup(createElement(ReferenceLockedChart, unavailable));
  assert.match(html, /^<p role="status" data-chart-unavailable="">This chart is not calculated yet\.<\/p>$/);
});
