import type { DivisionalChartKind } from '../../charts/types.ts';

type Placement = { sign: number; degInSign: number };

const divisionNumber: Record<DivisionalChartKind, number> = {
  d2: 2,
  d3: 3,
  d4: 4,
  d7: 7,
  d9: 9,
  d10: 10,
  d12: 12,
  d16: 16,
  d20: 20,
  d24: 24,
  d27: 27,
  d30: 30,
  d40: 40,
  d45: 45,
  d60: 60
};

function startOffset(kind: DivisionalChartKind, sign: number): number {
  switch (kind) {
    case 'd2': return sign % 2 === 0 ? 4 : 3;
    case 'd3':
    case 'd4':
    case 'd12':
    case 'd60': return 0;
    case 'd7': return sign % 2 === 0 ? 0 : 6;
    case 'd9': return [0, 8, 4][sign % 3];
    case 'd10': return sign % 2 === 0 ? 0 : 8;
    case 'd16': return [0, 4, 8][sign % 3];
    case 'd20': return [0, 8, 4][sign % 3];
    case 'd24': return sign % 2 === 0 ? 4 : 2;
    case 'd27': return [0, 2, 4, 6][sign % 4];
    case 'd40': return sign % 2 === 0 ? 0 : 5;
    case 'd45': return [0, 3, 6][sign % 3];
    case 'd30': return 0;
  }
}

function standardPlacement(kind: DivisionalChartKind, sign: number, degree: number): Placement {
  const divisions = divisionNumber[kind];
  const segment = Math.min(divisions - 1, Math.floor((degree * divisions) / 30 + 1e-12));
  const width = 30 / divisions;
  const localDegree = (degree - segment * width) * divisions;
  if (kind === 'd2') {
    return { sign: sign % 2 === 0 ? (segment === 0 ? 4 : 3) : (segment === 0 ? 3 : 4), degInSign: localDegree };
  }
  const step = kind === 'd3' ? 4 : kind === 'd4' ? 3 : 1;
  const anchor = kind === 'd16' || kind === 'd20' ? startOffset(kind, sign) : sign + startOffset(kind, sign);
  return { sign: (anchor + segment * step) % 12, degInSign: localDegree };
}

function trimshamsha(sign: number, degree: number): Placement {
  const oddRanges = [[0, 5, 7], [5, 10, 10], [10, 18, 8], [18, 25, 2], [25, 30, 1]];
  const evenRanges = [[0, 5, 1], [5, 12, 5], [12, 20, 8], [20, 25, 9], [25, 30, 0]];
  const ranges = sign % 2 === 0 ? oddRanges : evenRanges;
  const range = ranges.find(([start, end]) => degree >= start && degree < end) ?? ranges[ranges.length - 1];
  return {
    sign: range[2],
    degInSign: ((degree - range[0]) / (range[1] - range[0])) * 30
  };
}

export function divisionalPlacement(kind: DivisionalChartKind, sign: number, degree: number): Placement {
  if (!Number.isInteger(sign) || sign < 0 || sign > 11) throw new RangeError('sign must be an integer from 0 through 11');
  if (!Number.isFinite(degree) || degree < 0 || degree >= 30) throw new RangeError('degree must be between 0 and 30');
  return kind === 'd30' ? trimshamsha(sign, degree) : standardPlacement(kind, sign, degree);
}
