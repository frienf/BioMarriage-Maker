import type { Kundli } from '../types.ts';
import {
  type ChartFixture,
  type ChartKind,
  type ChartViewModel
} from './types.ts';

const DIVISIONAL_CHART_KINDS = new Set<ChartKind>(['d2', 'd3', 'd4', 'd7', 'd9', 'd10']);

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

  if (fixture === undefined || !DIVISIONAL_CHART_KINDS.has(kind)) return unavailable(kind);

  return {
    kind,
    status: 'available',
    referenceLagna: fixture.lagna,
    grahas: fixture.grahas
  };
}
