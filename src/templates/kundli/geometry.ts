import type { ChartStyle, Graha, GrahaPos } from '../../lib/kundli/types.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import { GRAHAS } from '../../lib/kundli/types.ts';

export type Pt = readonly [number, number];
export type Box = { x: number; y: number; w: number; h: number };
export type Cell = { id: number; poly: readonly Pt[]; box: Box; signAt: Pt };

export const CHART_SIZE = 400;
export const CANONICAL_VIEWBOX = { x: 0, y: 0, width: 896, height: 1200 } as const;

export function toCanonicalPoint(point: { x: number; y: number }): { x: number; y: number } {
  return { x: point.x * CANONICAL_VIEWBOX.width, y: point.y * CANONICAL_VIEWBOX.height };
}

export function toCanonicalBounds(bounds: { x: number; y: number; width: number; height: number }) {
  return {
    x: bounds.x * CANONICAL_VIEWBOX.width,
    y: bounds.y * CANONICAL_VIEWBOX.height,
    width: bounds.width * CANONICAL_VIEWBOX.width,
    height: bounds.height * CANONICAL_VIEWBOX.height
  };
}

const point = (x: number, y: number): Pt => [x, y];
const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });
const northCell = (id: number, poly: readonly Pt[], labelBox: Box, signAt: Pt): Cell => ({
  id,
  poly,
  box: labelBox,
  signAt
});

const A = point(0, 0);
const B = point(400, 0);
const C = point(400, 400);
const D = point(0, 400);
const T = point(200, 0);
const R = point(400, 200);
const M = point(200, 400);
const L = point(0, 200);
const O = point(200, 200);
const P1 = point(100, 100);
const P2 = point(300, 100);
const P3 = point(300, 300);
const P4 = point(100, 300);

export const NORTH_CELLS: readonly Cell[] = [
  northCell(1, [T, P2, O, P1], box(155, 55, 90, 90), point(200, 168)),
  northCell(2, [A, T, P1], box(56, 6, 88, 38), point(100, 80)),
  northCell(3, [A, P1, L], box(6, 56, 38, 88), point(80, 100)),
  northCell(4, [L, P1, O, P4], box(55, 155, 90, 90), point(172, 200)),
  northCell(5, [L, P4, D], box(6, 256, 38, 88), point(80, 300)),
  northCell(6, [D, P4, M], box(56, 356, 88, 38), point(100, 320)),
  northCell(7, [M, P4, O, P3], box(155, 255, 90, 90), point(200, 232)),
  northCell(8, [M, P3, C], box(256, 356, 88, 38), point(300, 320)),
  northCell(9, [C, P3, R], box(356, 256, 38, 88), point(320, 300)),
  northCell(10, [R, P3, O, P2], box(255, 155, 90, 90), point(228, 200)),
  northCell(11, [R, P2, B], box(356, 56, 38, 88), point(320, 100)),
  northCell(12, [B, P2, T], box(256, 6, 88, 38), point(300, 80))
];

const SOUTH_POSITIONS: readonly Pt[] = [
  point(100, 0),
  point(200, 0),
  point(300, 0),
  point(300, 100),
  point(300, 200),
  point(300, 300),
  point(200, 300),
  point(100, 300),
  point(0, 300),
  point(0, 200),
  point(0, 100),
  point(0, 0)
];

export const SOUTH_CELLS: readonly Cell[] = SOUTH_POSITIONS.map(([x, y], id) => northCell(
  id,
  [point(x, y), point(x + 100, y), point(x + 100, y + 100), point(x, y + 100)],
  box(x + 8, y + 22, 84, 70),
  point(x + 8, y + 16)
));

export function houseOfSign(sign: number, lagna: number): number {
  return ((sign - lagna + 12) % 12) + 1;
}

export function signOfHouse(house: number, lagna: number): number {
  return (lagna + house - 1) % 12;
}

export function grahasByCell(model: ChartViewModel, style: ChartStyle): Map<number, Graha[]> {
  const cells = style === 'north' ? NORTH_CELLS.map(({ id }) => id) : SOUTH_CELLS.map(({ id }) => id);
  const result = new Map(cells.map((id) => [id, [] as Graha[]]));
  if (model.status !== 'available' || model.grahas === null) return result;
  for (const graha of GRAHAS) {
    const sign = model.grahas[graha].sign;
    const id = style === 'north'
      ? model.referenceLagna === null ? undefined : houseOfSign(sign, model.referenceLagna)
      : sign;
    if (id !== undefined) result.get(id)?.push(graha);
  }
  return result;
}

type LabelLine = { text: string; x: number; y: number };
type PackedLabels = { lines: string[]; height: number };

function glyphWidth(glyph: string): number {
  if (glyph === ' ') return 0.3;
  if (glyph === '(' || glyph === ')' || glyph === '+') return 0.35;
  return 0.9;
}

export function estimateLabelWidth(text: string, fontPx: number): number {
  return [...text].reduce((sum, glyph) => sum + glyphWidth(glyph), 0) * fontPx;
}

function labelWidth(labels: readonly string[], fontPx: number): number {
  return labels.reduce((sum, label) => sum + estimateLabelWidth(label, fontPx), 0) +
    Math.max(0, labels.length - 1) * 0.3 * fontPx;
}

function packLabels(labels: readonly string[], box: Box, fontPx: number): PackedLabels {
  const lines: string[][] = [];
  let current: string[] = [];
  for (const label of labels) {
    const candidate = [...current, label];
    if (current.length > 0 && labelWidth(candidate, fontPx) > box.w) {
      lines.push(current);
      current = [label];
    } else {
      current = candidate;
    }
  }
  if (current.length > 0) lines.push(current);
  return {
    lines: lines.map((line) => line.join(' ')),
    height: lines.length * 1.25 * fontPx
  };
}

function fits(labels: readonly string[], box: Box, fontPx: number): boolean {
  const packed = packLabels(labels, box, fontPx);
  return packed.height <= box.h && labels.every((label) => labelWidth([label], fontPx) <= box.w);
}

function linesAt(labels: readonly string[], box: Box, fontPx: number): LabelLine[] {
  const packed = packLabels(labels, box, fontPx);
  const lineHeight = 1.25 * fontPx;
  const top = box.y + (box.h - packed.height) / 2;
  return packed.lines.map((text, index) => ({
    text,
    x: box.x + box.w / 2,
    y: top + fontPx + index * lineHeight
  }));
}

export function layoutLabels(
  labels: string[],
  box: Box,
  basePx = 15,
  minPx = 11
): { fontPx: number; lines: LabelLine[]; hidden: number } {
  if (labels.length === 0) return { fontPx: basePx, lines: [], hidden: 0 };

  for (let fontPx = basePx; fontPx >= minPx; fontPx -= 1) {
    if (fits(labels, box, fontPx)) return { fontPx, lines: linesAt(labels, box, fontPx), hidden: 0 };
  }

  for (let visible = labels.length - 1; visible > 0; visible -= 1) {
    const hidden = labels.length - visible;
    const shown = [...labels.slice(0, visible - 1), `+${hidden + 1}`];
    if (fits(shown, box, minPx)) {
      const lines = linesAt(shown, box, minPx);
      if (lines.at(-1)?.text.startsWith('+')) return { fontPx: minPx, lines, hidden };
    }
  }

  return {
    fontPx: minPx,
    lines: linesAt([`+${labels.length}`], box, minPx),
    hidden: labels.length
  };
}

export function canDraw(model: ChartViewModel, style: ChartStyle): boolean {
  return model.status === 'available' && (style === 'south' || model.referenceLagna !== null);
}

export function tableColumns(grahas: Record<Graha, GrahaPos>): Array<'graha' | 'sign' | 'house' | 'degree' | 'nakshatra' | 'retro'> {
  const columns: Array<'graha' | 'sign' | 'house' | 'degree' | 'nakshatra' | 'retro'> = ['graha', 'sign', 'house'];
  const positions = Object.values(grahas);
  if (positions.some((position) => position.deg !== undefined)) columns.push('degree');
  if (positions.some((position) => position.nakshatra !== undefined)) columns.push('nakshatra');
  if (GRAHAS.filter((graha) => graha !== 'rahu' && graha !== 'ketu')
    .some((graha) => grahas[graha].retro === true)) {
    columns.push('retro');
  }
  return columns;
}
