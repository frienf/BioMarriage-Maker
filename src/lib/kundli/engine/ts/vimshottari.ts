import type { DashaPeriod, DashaSubPeriod, Graha } from '../../types.ts';

const ORDER = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'] as const;
const YEARS: Record<Graha, number> = {
  ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17
};
const TOTAL_YEARS = 120;
export const NAKSHATRA_SPAN = 40 / 3;
const YEAR_MS = 365.2425 * 24 * 60 * 60 * 1000;

function instant(date: Date): string {
  return date.toISOString();
}

function addYears(date: Date, years: number): Date {
  const wholeYears = Math.floor(years);
  const result = new Date(date);
  result.setUTCFullYear(result.getUTCFullYear() + wholeYears);
  const fraction = years - wholeYears;
  if (fraction > 0) result.setTime(result.getTime() + fraction * YEAR_MS);
  return result;
}

function durationLabel(start: Date, end: Date): string {
  let years = Math.floor((end.getTime() - start.getTime()) / YEAR_MS);
  let months = Math.round(((end.getTime() - start.getTime()) / YEAR_MS - years) * 12);
  if (months === 12) {
    years += 1;
    months = 0;
  }
  if (months === 0) return `${years} year${years === 1 ? '' : 's'}`;
  return `${years} years ${months} months`;
}

function currentSubPeriod(
  majorLord: Graha,
  majorStart: Date,
  majorEnd: Date,
  reference: Date
): DashaSubPeriod | undefined {
  if (reference < majorStart || reference >= majorEnd) return undefined;
  const majorIndex = ORDER.indexOf(majorLord as (typeof ORDER)[number]);
  const majorDuration = majorEnd.getTime() - majorStart.getTime();
  let cursor = majorStart.getTime();
  for (let offset = 0; offset < ORDER.length; offset += 1) {
    const lord = ORDER[(majorIndex + offset) % ORDER.length];
    const end = offset === ORDER.length - 1
      ? majorEnd.getTime()
      : cursor + majorDuration * YEARS[lord] / TOTAL_YEARS;
    if (reference.getTime() >= cursor && reference.getTime() < end) {
      const startDate = new Date(cursor);
      const endDate = new Date(end);
      return {
        graha: lord,
        start: instant(startDate),
        end: instant(endDate),
        durationLabel: durationLabel(startDate, endDate),
        current: true
      };
    }
    cursor = end;
  }
  return undefined;
}

function hasValidInstantOrder(periods: readonly DashaPeriod[]): boolean {
  return periods.every((period, index) => {
    const start = Date.parse(period.start);
    const end = Date.parse(period.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return false;
    if (index > 0 && start < Date.parse(periods[index - 1].end)) return false;
    const child = period.subPeriod;
    return !child || (
      Date.parse(child.end) > Date.parse(child.start) &&
      Date.parse(child.start) >= start &&
      Date.parse(child.end) <= end
    );
  });
}

export function buildVimshottariPeriods(input: {
  moonNakshatra: number;
  degreeIntoNakshatra: number;
  birthInstant: string;
  referenceInstant?: string;
}): DashaPeriod[] {
  const { moonNakshatra, degreeIntoNakshatra } = input;
  const birth = new Date(input.birthInstant);
  const reference = new Date(input.referenceInstant ?? input.birthInstant);
  if (!Number.isInteger(moonNakshatra) || moonNakshatra < 0 || moonNakshatra > 26 ||
      !Number.isFinite(degreeIntoNakshatra) || degreeIntoNakshatra < 0 || degreeIntoNakshatra >= NAKSHATRA_SPAN ||
      !Number.isFinite(birth.getTime()) || !Number.isFinite(reference.getTime())) return [];

  const firstIndex = moonNakshatra % ORDER.length;
  const firstLord = ORDER[firstIndex];
  const firstYears = YEARS[firstLord] * (1 - degreeIntoNakshatra / NAKSHATRA_SPAN);
  const horizon = addYears(birth, TOTAL_YEARS);
  const periods: DashaPeriod[] = [];
  let cursor = birth;
  let index = firstIndex;
  let first = true;

  while (cursor < horizon && periods.length < ORDER.length * 2) {
    const lord = ORDER[index];
    const end = addYears(cursor, first ? firstYears : YEARS[lord]);
    const boundedEnd = end > horizon ? horizon : end;
    const current = reference >= cursor && reference < boundedEnd;
    periods.push({
      graha: lord,
        start: instant(cursor),
        end: instant(boundedEnd),
      durationLabel: durationLabel(cursor, boundedEnd),
      ...(current ? {
        current: true,
        subPeriod: currentSubPeriod(lord, cursor, boundedEnd, reference)
      } : {})
    });
    cursor = boundedEnd;
    index = (index + 1) % ORDER.length;
    first = false;
  }
  return hasValidInstantOrder(periods) ? periods : [];
}
