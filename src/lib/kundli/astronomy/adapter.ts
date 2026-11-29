import * as Astronomy from 'astronomy-engine';

export type AstroBody = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn';

const PLANET_BODIES: Record<Exclude<AstroBody, 'sun' | 'moon'>, Astronomy.Body> = {
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn
};

function assertDate(date: Date): void {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
    throw new RangeError('A valid UTC date is required.');
  }
}

/**
 * Astronomy Engine 2.1.19:
 * https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md
 *
 * SunPosition and EclipticGeoMoon return geocentric true ecliptic-of-date
 * coordinates. Other planets use GeoVector(..., true) followed by Ecliptic.
 */
export function geocentricEclipticOfDate(body: AstroBody, utc: Date): {
  lonDeg: number;
  latDeg: number;
  distAu: number;
} {
  assertDate(utc);
  if (body === 'sun') {
    const position = Astronomy.SunPosition(utc);
    return { lonDeg: position.elon, latDeg: position.elat, distAu: position.vec.Length() };
  }
  if (body === 'moon') {
    const position = Astronomy.EclipticGeoMoon(utc);
    return { lonDeg: position.lon, latDeg: position.lat, distAu: position.dist };
  }
  const vector = Astronomy.GeoVector(PLANET_BODIES[body], utc, true);
  const position = Astronomy.Ecliptic(vector);
  return { lonDeg: position.elon, latDeg: position.elat, distAu: position.vec.Length() };
}

export function greenwichApparentSiderealHours(utc: Date): number {
  assertDate(utc);
  return Astronomy.SiderealTime(utc);
}
