import type { Kundli } from './types.ts';

type Issue = { field: string; message: string };

function nakshatraFor(longitude: number): number {
  return Math.floor(Math.floor((longitude * 108) / 360 + 1e-12) / 4);
}

export function checkKundli(k: Kundli): Issue[] {
  const issues: Issue[] = [];
  const { grahas, lagna } = k.chart;

  if (grahas.ketu.sign !== (grahas.rahu.sign + 6) % 12) {
    issues.push({ field: 'chart.grahas.ketu', message: 'Ketu must be opposite Rahu.' });
  }

  if (lagna !== null && (lagna < 0 || lagna > 11 || !Number.isInteger(lagna))) {
    issues.push({ field: 'chart.lagna', message: 'Lagna must be a sign index.' });
  }

  if (k.mode === 'computed' && !k.birth) {
    issues.push({ field: 'birth', message: 'A computed chart must retain its birth input.' });
  }

  for (const [graha, position] of Object.entries(grahas)) {
    if (position.deg === undefined || position.nakshatra === undefined) continue;
    const longitude = position.sign * 30 + position.deg;
    const expected = nakshatraFor(longitude);
    if (position.nakshatra !== expected) {
      issues.push({
        field: `chart.grahas.${graha}.nakshatra`,
        message: 'Nakshatra does not match the sign and degree.'
      });
    }
  }

  return issues;
}
