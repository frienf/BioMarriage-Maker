import { CHART_FIXTURES, DASHA_FIXTURE } from '../../../../lib/kundli/charts/fixtures.ts';
import { CHART_KINDS, type ChartKind, type DivisionalChartKind } from '../../../../lib/kundli/charts/types.ts';
import { getKundliLayoutManifest } from '../../../../templates/kundli/layout-manifest.ts';

export type SampleKundliChartSelection = {
  chartKind: ChartKind;
  fixtureProps:
    | { dashaFixture: typeof DASHA_FIXTURE.dasha; fixture: true }
    | { chartFixture: (typeof CHART_FIXTURES)[DivisionalChartKind]['chart']; fixture: true }
    | { fixture: false };
  sourceHash?: string;
};

export function selectSampleKundliChart(
  chart: string | undefined,
  fallback: ChartKind
): SampleKundliChartSelection {
  const chartKind: ChartKind = chart && CHART_KINDS.includes(chart as ChartKind)
    ? chart as ChartKind
    : fallback;

  if (chartKind === 'dasha') {
    return {
      chartKind,
      fixtureProps: { dashaFixture: DASHA_FIXTURE.dasha, fixture: true },
    };
  }

  if (chartKind === 'd4') {
    return { chartKind, fixtureProps: { fixture: false } };
  }

  const fixture = CHART_FIXTURES[chartKind as DivisionalChartKind];
  return {
    chartKind,
    fixtureProps: fixture
      ? { chartFixture: fixture.chart, fixture: true }
      : { fixture: false },
    sourceHash: getKundliLayoutManifest(chartKind).sourceHash,
  };
}
