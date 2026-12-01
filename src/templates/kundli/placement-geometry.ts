import { estimateLabelWidth } from './geometry.ts';
import type { PlacementArrangement } from './layout-manifest.ts';

export type PlacementBox = Readonly<{ x: number; y: number; width: number; height: number }>;
export type PlacementRegion = PlacementBox;
export type PlacementPoint = Readonly<{ x: number; y: number }>;
export type PlacementGeometry = Readonly<{ box: PlacementBox; positions: readonly PlacementPoint[] }>;

export function arrangementPlacement(
  labels: readonly string[],
  region: PlacementRegion,
  arrangement: PlacementArrangement,
  viewBox: { width: number; height: number },
  fontPx: number
): PlacementGeometry {
  const lineHeight = 1.25 * fontPx / viewBox.height;
  const widths = labels.map((label) => estimateLabelWidth(label, fontPx) / viewBox.width);
  if (arrangement === 'vertical-stack') {
    const height = labels.length * lineHeight;
    const width = Math.max(...widths, 0);
    const box = { x: region.x + (region.width - width) / 2, y: region.y + (region.height - height) / 2, width, height };
    return {
      box,
      positions: labels.map((_, index) => ({
        x: box.x + box.width / 2,
        y: box.y + (box.height - height) / 2 + fontPx / viewBox.height + index * lineHeight
      }))
    };
  }
  const spacing = .3 * fontPx / viewBox.width;
  const width = widths.reduce((sum, value) => sum + value, 0) + Math.max(0, labels.length - 1) * spacing;
  const box = { x: region.x + (region.width - width) / 2, y: region.y + (region.height - lineHeight) / 2, width, height: lineHeight };
  let x = box.x;
  return {
    box,
    positions: widths.map((labelWidth) => {
      const position = { x: x + labelWidth / 2, y: box.y + box.height / 2 + fontPx / (3 * viewBox.height) };
      x += labelWidth + spacing;
      return position;
    })
  };
}

export function arrangementBox(
  labels: readonly string[],
  region: PlacementRegion,
  arrangement: PlacementArrangement,
  viewBox: { width: number; height: number },
  fontPx: number
): PlacementBox {
  return arrangementPlacement(labels, region, arrangement, viewBox, fontPx).box;
}
