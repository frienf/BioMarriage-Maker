import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { KundliPage } from '../src/templates/kundli/kundli-page.tsx';
import { defaultPageTheme } from '../src/templates/kundli/page-theme.ts';
import { SAMPLE_MANUAL } from '../src/lib/kundli/samples.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { CHART_FIXTURES, DASHA_FIXTURE } from '../src/lib/kundli/charts/fixtures.ts';

const data = { fullName: 'Aarav Deshmukh', kundli: SAMPLE_MANUAL };
const fixture = { fixture: true as const };

function render(chartKind: 'd1' | 'd9' | 'dasha') {
  return renderToStaticMarkup(createElement(KundliPage, {
    data,
    theme: defaultPageTheme(),
    lang: 'en',
    instanceId: `integration-${chartKind}`,
    chartKind,
    ...(chartKind === 'dasha'
      ? { dashaFixture: DASHA_FIXTURE.dasha, ...fixture }
      : { chartFixture: chartKind === 'd1' ? data.kundli.chart : CHART_FIXTURES[chartKind].chart, ...fixture })
  }));
}

test('the page entry point selects the reference chart ID without changing the shell', () => {
  const d1 = render('d1');
  const d9 = render('d9');
  assert.match(d1, /data-chart-id="d1"/);
  assert.match(d9, /data-chart-id="d9"/);
  assert.match(d1, /data-chart-frame="plain"/);
  assert.match(d1, /background:#FFFFFF/);
  assert.doesNotMatch(d1, /data-chart-artwork/);
});

test('reference charts keep a fixed square canvas at narrow widths', () => {
  const html = render('d1');
  assert.match(html, /data-chart-canvas="true"/);
  assert.match(html, /width:440px;height:440px/);
  assert.match(html, /preserveAspectRatio="xMidYMid meet"/);
});

test('Dasha continues through the same page entry point', () => {
  const html = render('dasha');
  assert.match(html, /data-chart-id="dasha"/);
  assert.match(html, /data-dasha-timeline/);
  assert.equal((html.match(/data-chart-artwork/g) ?? []).length, 0);
  assert.ok(kundliLabels('en').ui.chartTitles.dasha);
});
