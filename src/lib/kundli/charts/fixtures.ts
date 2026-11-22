import type { DashaPeriod } from '../types.ts';
import type { ChartFixture, ChartKind } from './types.ts';

type DivisionalChartKind = Exclude<ChartKind, 'd1' | 'chandra' | 'surya' | 'dasha'>;

export type VisualChartFixture = {
  kind: DivisionalChartKind;
  status: 'fixture';
  chart: ChartFixture;
};

export type VisualDashaFixture = {
  kind: 'dasha';
  status: 'fixture';
  dasha: DashaPeriod[];
};

const chart = (lagna: number, signs: Record<keyof ChartFixture['grahas'], number>): ChartFixture => ({
  lagna,
  grahas: Object.fromEntries(
    Object.entries(signs).map(([graha, sign]) => [graha, { sign }])
  ) as ChartFixture['grahas']
});

// Design-only values; never merge into a customer Kundli.
// shortcut: the reference doc has D9/D10 rows only, so those documented placements
// are reused for the other unapproved visual slots until their examples exist.
const d9 = chart(6, {
  sun: 9, moon: 11, mars: 8, mercury: 10, jupiter: 3,
  venus: 1, saturn: 5, rahu: 2, ketu: 8
});

const d10 = chart(9, {
  sun: 0, moon: 2, mars: 7, mercury: 1, jupiter: 6,
  venus: 11, saturn: 10, rahu: 5, ketu: 11
});

export const CHART_FIXTURES: Record<DivisionalChartKind, VisualChartFixture> = {
  d2: { kind: 'd2', status: 'fixture', chart: d9 },
  d3: { kind: 'd3', status: 'fixture', chart: d10 },
  d4: { kind: 'd4', status: 'fixture', chart: d9 },
  d7: { kind: 'd7', status: 'fixture', chart: d10 },
  d9: { kind: 'd9', status: 'fixture', chart: d9 },
  d10: { kind: 'd10', status: 'fixture', chart: d10 }
};

export const DASHA_FIXTURE: VisualDashaFixture = {
  kind: 'dasha',
  status: 'fixture',
  dasha: [
    {
      graha: 'venus',
      start: '2018-04-12',
      end: '2038-04-12',
      durationLabel: '20 years',
      current: true,
      subPeriod: {
        graha: 'mercury',
        start: '2025-02-10',
        end: '2027-12-12',
        durationLabel: '2 years 10 months',
        current: true
      }
    },
    { graha: 'sun', start: '2038-04-12', end: '2044-04-12', durationLabel: '6 years' },
    { graha: 'moon', start: '2044-04-12', end: '2054-04-12', durationLabel: '10 years' },
    { graha: 'mars', start: '2054-04-12', end: '2061-04-12', durationLabel: '7 years' },
    { graha: 'rahu', start: '2061-04-12', end: '2079-04-12', durationLabel: '18 years' }
  ]
};
