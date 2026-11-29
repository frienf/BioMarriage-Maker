const J2000_MS = Date.parse('2000-01-01T12:00:00.000Z');
const DAYS_PER_TROPICAL_YEAR = 365.2425;

/**
 * Lahiri/Chitrapaksha reference convention.
 * The independent reference requirement is tracked in
 * docs/architecture/kundli-validation-plan.md; this remains P3-gated.
 */
export function lahiriAyanamsaDeg(utc: Date): number {
  if (!(utc instanceof Date) || !Number.isFinite(utc.getTime())) {
    throw new RangeError('A valid UTC date is required.');
  }
  const tropicalYears = (utc.getTime() - J2000_MS) / 86400000 / DAYS_PER_TROPICAL_YEAR;
  return 23.853055555555556 + (50.290966 / 3600) * tropicalYears;
}
