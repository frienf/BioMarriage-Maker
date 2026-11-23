import type { DashaPeriod } from './types.ts';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function daysInMonth(year: number, month: number): number {
  if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function isValidDashaDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

export function areDashaPeriodsValid(periods: readonly DashaPeriod[]): boolean {
  let currentPeriods = 0;
  const ordered = [...periods].sort((left, right) => left.start.localeCompare(right.start));

  for (const [index, period] of ordered.entries()) {
    if (!isValidDashaDate(period.start) || !isValidDashaDate(period.end) || period.end <= period.start) return false;
    if (period.current) currentPeriods += 1;
    const child = period.subPeriod;
    if (child) {
      if (!isValidDashaDate(child.start) || !isValidDashaDate(child.end) || child.end <= child.start) return false;
      if (child.start < period.start || child.end > period.end || (child.current && !period.current)) return false;
    }
    if (index > 0 && period.start < ordered[index - 1].end) return false;
  }

  return currentPeriods <= 1;
}
