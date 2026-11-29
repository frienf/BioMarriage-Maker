export function norm360(value: number): number {
  const normalized = value % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

export function signOf(siderealLonDeg: number): number {
  return Math.floor(norm360(siderealLonDeg) / 30);
}

export function nakshatraOf(siderealLonDeg: number): { index: number; pada: 1 | 2 | 3 | 4 } {
  const padaIndex = Math.floor((norm360(siderealLonDeg) * 108) / 360 + 1e-12);
  return {
    index: Math.floor(padaIndex / 4),
    pada: (padaIndex % 4 + 1) as 1 | 2 | 3 | 4
  };
}
