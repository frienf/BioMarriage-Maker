import { greenwichApparentSiderealHours } from '../../astronomy/adapter.ts';
import { norm360 } from './nakshatra.ts';

const J2000_MS = Date.parse('2000-01-01T12:00:00.000Z');

export function meanObliquityDeg(utc: Date): number {
  if (!(utc instanceof Date) || !Number.isFinite(utc.getTime())) {
    throw new RangeError('A valid UTC date is required.');
  }
  const centuries = (utc.getTime() - J2000_MS) / 86400000 / 36525;
  const arcSeconds = 84381.448 - 46.815 * centuries - 0.00059 * centuries ** 2 + 0.001813 * centuries ** 3;
  return arcSeconds / 3600;
}

export function ascendantFromRamc(ramcDeg: number, latDeg: number, obliquityDeg: number): number {
  if (![ramcDeg, latDeg, obliquityDeg].every(Number.isFinite) || latDeg < -90 || latDeg > 90) {
    throw new RangeError('Invalid ascendant input.');
  }
  const theta = ramcDeg * Math.PI / 180;
  const latitude = latDeg * Math.PI / 180;
  const obliquity = obliquityDeg * Math.PI / 180;
  return norm360(Math.atan2(
    Math.cos(theta),
    -(Math.sin(theta) * Math.cos(obliquity) + Math.tan(latitude) * Math.sin(obliquity))
  ) * 180 / Math.PI);
}

export function ascendantTropicalDeg(utc: Date, latDeg: number, eastLonDeg: number): number {
  const ramcDeg = norm360(greenwichApparentSiderealHours(utc) * 15 + eastLonDeg);
  return ascendantFromRamc(ramcDeg, latDeg, meanObliquityDeg(utc));
}
