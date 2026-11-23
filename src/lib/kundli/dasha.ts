import type { DashaPeriod, DashaSubPeriod } from './types.ts';
import { areDashaPeriodsValid } from './dasha-validation.ts';

export type DashaTimelineViewModel = {
  status: 'available' | 'unavailable';
  periods: DashaPeriod[];
  currentPeriod: DashaPeriod | null;
  currentSubPeriod: DashaSubPeriod | null;
};

export function buildDashaTimelineModel(periods?: readonly DashaPeriod[]): DashaTimelineViewModel {
  if (!periods || periods.length === 0 || !areDashaPeriodsValid(periods)) {
    return { status: 'unavailable', periods: [], currentPeriod: null, currentSubPeriod: null };
  }

  const ordered = periods
    .map((period, index) => ({ period, index }))
    .sort((left, right) => left.period.start.localeCompare(right.period.start) || left.index - right.index)
    .map(({ period }) => period);
  const currentPeriods = ordered.filter((period) => period.current);
  if (currentPeriods.length > 1) {
    return { status: 'unavailable', periods: [], currentPeriod: null, currentSubPeriod: null };
  }
  const currentPeriod = currentPeriods[0] ?? null;
  const currentSubPeriod = currentPeriod?.subPeriod?.current ? currentPeriod.subPeriod : null;

  return { status: 'available', periods: ordered, currentPeriod, currentSubPeriod };
}
