import type { Kundli } from '../types.ts';
import {
  type ChartFixture,
  type ChartKind,
  type ChartViewModel,
  type DivisionalChartKind
} from './types.ts';

const DIVISIONAL_CHART_KINDS = new Set<ChartKind>([
  'd2', 'd3', 'd4', 'd7', 'd9', 'd10', 'd12', 'd16', 'd20',
  'd24', 'd27', 'd30', 'd40', 'd45', 'd60'
]);

const unavailable = (kind: ChartKind): ChartViewModel => ({
  kind,
  status: 'unavailable',
  referenceLagna: null,
  grahas: null
});

export function buildChartViewModel(
  kundli: Kundli,
  kind: ChartKind,
  fixture?: ChartFixture
): ChartViewModel {
  if (kind === 'd1') {
    return {
      kind,
      status: 'available',
      referenceLagna: kundli.chart.lagna,
      grahas: kundli.chart.grahas
    };
  }

  if (kind === 'chandra' || kind === 'surya') {
    return {
      kind,
      status: 'available',
      referenceLagna: kundli.chart.grahas[kind === 'chandra' ? 'moon' : 'sun'].sign,
      grahas: kundli.chart.grahas
    };
  }

  if (!DIVISIONAL_CHART_KINDS.has(kind)) return unavailable(kind);
  if (kundli.mode === 'computed') {
    const chart = kundli.report?.charts?.[kind as DivisionalChartKind];
    if (chart) {
      return {
        kind,
        status: 'available',
        referenceLagna: chart.lagna,
        grahas: chart.grahas
      };
    }
  }

  if (fixture === undefined) return unavailable(kind);

  return {
    kind,
    status: 'available',
    referenceLagna: fixture.lagna,
    grahas: fixture.grahas
  };
}
