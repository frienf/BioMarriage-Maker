import type { KundliChart } from '../types.ts';

export const DIVISIONAL_CHART_KINDS = [
  'd2',
  'd3',
  'd4',
  'd7',
  'd9',
  'd10',
] as const;

export const CHART_KINDS = [
  'd1',
  'chandra',
  'surya',
  ...DIVISIONAL_CHART_KINDS,
  'dasha'
] as const;

export type ChartKind = (typeof CHART_KINDS)[number];
export type DivisionalChartKind = (typeof DIVISIONAL_CHART_KINDS)[number];
export type ChartAvailability = 'available' | 'unavailable';

export type ChartViewModel = {
  kind: ChartKind;
  status: ChartAvailability;
  referenceLagna: number | null;
  grahas: KundliChart['grahas'] | null;
};

/** A non-customer chart snapshot used only by development or validated report code. */
export type ChartFixture = KundliChart;
