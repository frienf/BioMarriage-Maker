import { norm360 } from './nakshatra.ts';

const J2000_MS = Date.parse('2000-01-01T12:00:00.000Z');

export function meanLunarNodeLonDeg(utc: Date): number {
  if (!(utc instanceof Date) || !Number.isFinite(utc.getTime())) {
    throw new RangeError('A valid UTC date is required.');
  }
  const centuries = (utc.getTime() - J2000_MS) / 86400000 / 36525;
  return norm360(125.04452 - 1934.136261 * centuries + 0.0020708 * centuries ** 2 + centuries ** 3 / 450000);
}

export function ketuFromRahu(rahuLonDeg: number): number {
  return norm360(rahuLonDeg + 180);
}
