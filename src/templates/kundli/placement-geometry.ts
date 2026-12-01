import { estimateLabelWidth } from './geometry.ts';
import type { PlacementArrangement } from './layout-manifest.ts';

export type PlacementBox = Readonly<{ x: number; y: number; width: number; height: number }>;
export type PlacementRegion = PlacementBox;

export function arrangementBox(
  labels: readonly string[],
  region: PlacementRegion,
  arrangement: PlacementArrangement,
  viewBox: { width: number; height: number },
  fontPx: number
): PlacementBox {
  const lineHeight = 1.25 * fontPx / viewBox.height;
  const widths = labels.map((label) => estimateLabelWidth(label, fontPx) / viewBox.width);
  if (arrangement === 'vertical-stack') {
    const height = labels.length * lineHeight;
    const width = Math.max(...widths, 0);
    return { x: region.x + (region.width - width) / 2, y: region.y + (region.height - height) / 2, width, height };
  }
  const width = widths.reduce((sum, value) => sum + value, 0) +
    Math.max(0, labels.length - 1) * .3 * fontPx / viewBox.width;
  return { x: region.x + (region.width - width) / 2, y: region.y + (region.height - lineHeight) / 2, width, height: lineHeight };
}
