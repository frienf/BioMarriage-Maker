import type { DashaPeriod } from './types.ts';
import { GRAHAS, type Graha } from './types.ts';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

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

export function isValidDashaInstant(value: string): boolean {
  if (isValidDashaDate(value)) return true;
  return ISO_TIMESTAMP.test(value) &&
    isValidDashaDate(value.slice(0, 10)) &&
    Number.isFinite(Date.parse(value));
}

function dashaTime(value: string): number {
  return isValidDashaDate(value) ? Date.parse(`${value}T00:00:00.000Z`) : Date.parse(value);
}

function isGraha(value: unknown): value is Graha {
  return typeof value === 'string' && GRAHAS.includes(value as Graha);
}

function isDurationLabel(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function areDashaPeriodsValid(periods: readonly DashaPeriod[]): boolean {
  let currentPeriods = 0;

  for (const [index, period] of periods.entries()) {
    if (!isGraha(period.graha) || !isDurationLabel(period.durationLabel) ||
        !isValidDashaInstant(period.start) || !isValidDashaInstant(period.end) ||
        dashaTime(period.end) <= dashaTime(period.start)) return false;
    if (period.current) currentPeriods += 1;
    const child = period.subPeriod;
    if (child) {
      if (!isGraha(child.graha) || !isDurationLabel(child.durationLabel) ||
          !isValidDashaInstant(child.start) || !isValidDashaInstant(child.end) ||
          dashaTime(child.end) <= dashaTime(child.start)) return false;
      if (dashaTime(child.start) < dashaTime(period.start) ||
          dashaTime(child.end) > dashaTime(period.end) ||
          (child.current && !period.current)) return false;
    }
    if (index > 0 && dashaTime(period.start) < dashaTime(periods[index - 1].end)) return false;
  }

  return currentPeriods <= 1;
}
