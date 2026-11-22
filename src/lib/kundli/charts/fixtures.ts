import type { DashaPeriod } from '../types.ts';
import type { ChartFixture, DivisionalChartKind } from './types.ts';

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

const deepFreeze = <T>(value: T): T => {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const nested of Object.values(value as Record<string, unknown>)) deepFreeze(nested);
  return value;
};

// Design-only values from chart-reference-data.md; never merge into a customer Kundli.
const d2 = chart(4, {
  sun: 5, moon: 5, mars: 4, mercury: 4, jupiter: 5,
  venus: 5, saturn: 5, rahu: 4, ketu: 4
});

const d3 = chart(7, {
  sun: 8, moon: 3, mars: 5, mercury: 8, jupiter: 0,
  venus: 11, saturn: 1, rahu: 1, ketu: 7
});

const d4 = chart(6, {
  sun: 7, moon: 4, mars: 5, mercury: 10, jupiter: 3,
  venus: 0, saturn: 3, rahu: 1, ketu: 7
});

const d7 = chart(0, {
  sun: 6, moon: 6, mars: 11, mercury: 8, jupiter: 2,
  venus: 3, saturn: 6, rahu: 8, ketu: 2
});

const d9 = chart(6, {
  sun: 9, moon: 11, mars: 8, mercury: 10, jupiter: 3,
  venus: 1, saturn: 5, rahu: 2, ketu: 8
});

const d10 = chart(9, {
  sun: 0, moon: 2, mars: 7, mercury: 1, jupiter: 6,
  venus: 11, saturn: 10, rahu: 5, ketu: 11
});

export const CHART_FIXTURES: Record<DivisionalChartKind, VisualChartFixture> = deepFreeze({
  d2: { kind: 'd2', status: 'fixture', chart: d2 },
  d3: { kind: 'd3', status: 'fixture', chart: d3 },
  d4: { kind: 'd4', status: 'fixture', chart: d4 },
  d7: { kind: 'd7', status: 'fixture', chart: d7 },
  d9: { kind: 'd9', status: 'fixture', chart: d9 },
  d10: { kind: 'd10', status: 'fixture', chart: d10 }
});

export const DASHA_FIXTURE: VisualDashaFixture = deepFreeze({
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
});
