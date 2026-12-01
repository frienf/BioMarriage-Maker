import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { KundliPage } from '../src/templates/kundli/kundli-page.tsx';
import { defaultPageTheme } from '../src/templates/kundli/page-theme.ts';
import { pageThemeFor } from '../src/templates/kundli/page-theme.ts';
import { TEMPLATES } from '../src/templates/catalog.ts';
import { SAMPLE_MANUAL } from '../src/lib/kundli/samples.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { CHART_FIXTURES, DASHA_FIXTURE } from '../src/lib/kundli/charts/fixtures.ts';
import { getKundliLayoutManifest } from '../src/templates/kundli/layout-manifest.ts';
import { REFERENCE_CHART_SIZE, chartPageLayout } from '../src/templates/kundli/chart-layout.ts';
import { selectSampleKundliChart } from '../src/app/print/sample-kundli/[variant]/chart-selection.ts';
import type { Biodata } from '../src/lib/biodata.ts';

const data = { fullName: 'Aarav Deshmukh', kundli: SAMPLE_MANUAL } as unknown as Biodata;
const fixture = { fixture: true as const };

const supportedNewCharts = ['chandra', 'surya', 'd2', 'd3', 'd7', 'd10', 'd12', 'd16',
  'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60'] as const;

function render(chartKind: 'd1' | 'd9' | 'dasha' | typeof supportedNewCharts[number]) {
  return renderToStaticMarkup(createElement(KundliPage, {
    data,
    theme: defaultPageTheme(),
    lang: 'en',
    instanceId: `integration-${chartKind}`,
    chartKind,
    ...(chartKind === 'dasha'
      ? { dashaFixture: DASHA_FIXTURE.dasha, ...fixture }
      : { chartFixture: chartKind === 'd1' || chartKind === 'chandra' || chartKind === 'surya'
        ? data.kundli!.chart
        : CHART_FIXTURES[chartKind].chart, ...fixture })
  }));
}

test('the page boundary routes every supported new chart to its locked source', () => {
  for (const chartKind of supportedNewCharts) {
    const html = render(chartKind);
    const manifest = getKundliLayoutManifest(chartKind);
    assert.match(html, new RegExp(`data-chart-id="${chartKind}"`));
    assert.match(html, new RegExp(`data-reference-source-hash="${manifest.sourceHash}"`));
    assert.match(html, /data-chart-canvas="true"/);
    assert.match(html, /width:440px;height:440px/);
    assert.match(html, /preserveAspectRatio="xMidYMid meet"/);
    assert.doesNotMatch(html, /width:100%/);
  }
});

test('the sample-kundli route selection carries every new chart into page props', () => {
  for (const chartKind of supportedNewCharts) {
    const selection = selectSampleKundliChart(chartKind, 'd1');
    assert.equal(selection.chartKind, chartKind);
    assert.equal(selection.fixtureProps.fixture, chartKind === 'chandra' || chartKind === 'surya' ? false : true);
    assert.equal(selection.sourceHash, getKundliLayoutManifest(chartKind).sourceHash);
    if (chartKind === 'chandra' || chartKind === 'surya') {
      assert.equal('chartFixture' in selection.fixtureProps, false);
    } else {
      assert.deepEqual(selection.fixtureProps, {
        chartFixture: CHART_FIXTURES[chartKind].chart,
        fixture: true
      });
    }
  }
});

test('the sample-kundli route sends D4 to the existing unavailable renderer', () => {
  const selection = selectSampleKundliChart('d4', 'd1');
  assert.deepEqual(selection, {
    chartKind: 'd4',
    fixtureProps: { fixture: false }
  });

  const html = renderToStaticMarkup(createElement(KundliPage, {
    data,
    theme: defaultPageTheme(),
    lang: 'en',
    instanceId: 'integration-d4-route',
    chartKind: selection.chartKind,
    ...selection.fixtureProps
  }));
  assert.match(html, /data-chart-id="d4"/);
  assert.match(html, /data-chart-unavailable/);
  assert.doesNotMatch(html, /data-reference-source-hash/);
});

test('D4 remains unavailable at the page boundary', () => {
  const html = renderToStaticMarkup(createElement(KundliPage, {
    data,
    theme: defaultPageTheme(),
    lang: 'en',
    instanceId: 'integration-d4',
    chartKind: 'd4',
    chartFixture: CHART_FIXTURES.d4.chart,
    ...fixture
  }));
  assert.match(html, /data-chart-id="d4"/);
  assert.match(html, /data-chart-unavailable/);
  assert.doesNotMatch(html, /data-reference-source-hash/);
});

test('reference integration preserves frame and decorative theme DOM', () => {
  const artworkTheme = pageThemeFor(TEMPLATES.find((def) => def.layout === 'chitra')!);
  const html = renderToStaticMarkup(createElement(KundliPage, {
    data,
    theme: artworkTheme,
    lang: 'en',
    instanceId: 'integration-artwork',
    chartKind: 'd2',
    frameSrc: 'data:image/svg+xml,test-frame',
    chartFixture: CHART_FIXTURES.d2.chart,
    ...fixture
  }));
  assert.match(html, /data-chart-frame="artwork"/);
  assert.match(html, /data-chart-artwork="" data-chart-artwork-overlap="allowed"/);
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /data-chart-id="d2"/);
});

test('the page entry point selects the reference chart ID without changing the shell', () => {
  const d1 = render('d1');
  const d9 = render('d9');
  assert.match(d1, /data-chart-id="d1"/);
  assert.match(d9, /data-chart-id="d9"/);
  assert.match(d1, /data-chart-frame="plain"/);
  assert.match(d1, /background:#FFFFFF/);
  assert.doesNotMatch(d1, /data-chart-artwork/);
});

test('reference charts keep the fixed-canvas contract under a 360px width constraint', () => {
  const widthConstraint = 360;
  const html = render('d1');
  const layout = chartPageLayout(defaultPageTheme().frame);
  assert.equal(layout.chartSize, REFERENCE_CHART_SIZE);
  assert.equal(REFERENCE_CHART_SIZE, 440);
  assert.ok(REFERENCE_CHART_SIZE > widthConstraint);
  assert.match(html, /data-chart-canvas="true"/);
  assert.match(html, /width:440px;height:440px/);
  assert.match(html, /flex:0 0 auto/);
  assert.match(html, /preserveAspectRatio="xMidYMid meet"/);
});

test('Dasha continues through the same page entry point', () => {
  const html = render('dasha');
  assert.match(html, /data-chart-id="dasha"/);
  assert.match(html, /data-dasha-timeline/);
  assert.equal((html.match(/data-chart-artwork/g) ?? []).length, 0);
  assert.ok(kundliLabels('en').ui.chartTitles.dasha);
});
