import type { ChartRenderData } from './chart-data-adapter.ts';
import { estimateLabelWidth } from './geometry.ts';
import type { FrameBounds, KundliLayoutManifest, Point, PlacementArrangement } from './layout-manifest.ts';

export type FitBox = Readonly<{ x: number; y: number; width: number; height: number }>;
export type FitPlacement = Readonly<{
  house: number;
  labels: readonly string[];
  box: FitBox;
  arrangement?: PlacementArrangement;
}>;
export type FitDiagnostic = Readonly<{
  chartId: string;
  house: number | 'global';
  labels: readonly string[];
  reason: string;
}>;
export type ChartFitOptions = Readonly<{
  placements?: readonly FitPlacement[];
  expectedPlanets?: readonly string[];
  aspectRatio?: number;
  anchors?: Readonly<Record<string, Point>>;
  fontPx?: number;
  anchorTolerance?: number;
}>;
export type ChartFitResult = Readonly<{
  ok: boolean;
  diagnostics: readonly FitDiagnostic[];
  labels: readonly string[];
}>;

const measured = (bounds: FrameBounds | undefined): FitBox | undefined =>
  bounds?.measured ? { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height } : undefined;

function overlaps(a: FitBox, b: FitBox): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width &&
    a.y < b.y + b.height && b.y < a.y + a.height;
}

function inside(point: Point, polygon: readonly Point[]): boolean {
  let result = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
    if (Math.abs(cross) < 1e-9 && point.x >= Math.min(a.x, b.x) && point.x <= Math.max(a.x, b.x) &&
      point.y >= Math.min(a.y, b.y) && point.y <= Math.max(a.y, b.y)) return true;
    if ((a.y > point.y) !== (b.y > point.y) && point.x < (b.x - a.x) *
      (point.y - a.y) / (b.y - a.y) + a.x) result = !result;
  }
  return result;
}

function arrangementBox(labels: readonly string[], region: FitBox, arrangement: PlacementArrangement,
  manifest: KundliLayoutManifest, fontPx: number): FitBox {
  const lineHeight = 1.25 * fontPx / manifest.viewBox.height;
  const widths = labels.map((label) => estimateLabelWidth(label, fontPx) / manifest.viewBox.width);
  if (arrangement === 'compact-horizontal-row' || arrangement === 'reference') {
    const width = widths.reduce((sum, value) => sum + value, 0) + Math.max(0, labels.length - 1) *
      .3 * fontPx / manifest.viewBox.width;
    return { x: region.x + (region.width - width) / 2, y: region.y + (region.height - lineHeight) / 2,
      width, height: lineHeight };
  }
  if (arrangement === 'vertical-stack') {
    const height = labels.length * lineHeight;
    const width = Math.max(...widths, 0);
    return { x: region.x + (region.width - width) / 2, y: region.y + (region.height - height) / 2, width,
      height };
  }
  return region;
}

export function validateChartFit(
  manifest: KundliLayoutManifest,
  data: ChartRenderData,
  options: ChartFitOptions = {}
): ChartFitResult {
  const labels = data.planets.map((planet) => planet.name);
  const diagnostics: FitDiagnostic[] = [];
  const add = (reason: string, house: number | 'global' = 'global', affected = labels) =>
    diagnostics.push({ chartId: manifest.id, house, labels: [...affected], reason });

  if (data.status !== 'available' || data.diagnostics.length > 0) {
    for (const diagnostic of data.diagnostics) add(`no-data:${diagnostic.code}`);
    if (diagnostics.length === 0) add('no-data');
    return { ok: false, diagnostics, labels };
  }
  if (options.aspectRatio !== undefined && Math.abs(options.aspectRatio - manifest.aspectRatio) > 1e-6) {
    add('aspect-ratio');
  }
  for (const [id, point] of Object.entries(options.anchors ?? {})) {
    const anchor = id === manifest.lagnaAnchor?.id ? manifest.lagnaAnchor.point :
      manifest.signAnchors?.find((item) => item.id === id)?.point;
    if (anchor && Math.hypot(anchor.x - point.x, anchor.y - point.y) > (options.anchorTolerance ?? .005)) {
      add('anchor-drift');
    }
  }
  for (const planet of options.expectedPlanets ?? []) {
    if (!data.planets.some((item) => item.graha === planet || item.name === planet || item.abbr === planet)) {
      add('missing-planet', 'global', [planet]);
    }
  }

  const explicit = options.placements ?? [];
  const placements = explicit.length ? explicit : data.cells.flatMap((cell) => {
    const house = manifest.houses[cell.house - 1];
    const region = measured(manifest.placementRegions?.find((item) => item.house === cell.house)?.bounds) ??
      measured(house?.labelBounds);
    if (!region || cell.grahas.length === 0) return [];
    const cellLabels = data.planets.filter((planet) => planet.house === cell.house).map((planet) => planet.name);
    return cellLabels.length ? [{ house: cell.house, labels: cellLabels, box: region }] : [];
  });
  const signBoxes = (manifest.signAnchors ?? []).map((anchor) => measured(anchor.labelBounds)).filter(Boolean) as FitBox[];
  const boxes = placements.map((placement) => {
    const region = measured(manifest.placementRegions?.find((item) => item.house === placement.house)?.bounds) ??
      placement.box;
    const regionManifest = manifest.placementRegions?.find((item) => item.house === placement.house);
    if (!regionManifest && !explicit.length) {
      add('manifest-missing-placement-region', placement.house, placement.labels);
      return { placement, box: region };
    }
    if (regionManifest && !measured(regionManifest.bounds)) {
      add('manifest-missing-region-bounds', placement.house, placement.labels);
      return { placement, box: placement.box };
    }
    if (regionManifest && !regionManifest.arrangements?.length) {
      add('manifest-missing-arrangements', placement.house, placement.labels);
      return { placement, box: placement.box };
    }
    const arrangements = regionManifest?.arrangements;
    if (regionManifest && placement.arrangement && !arrangements?.includes(placement.arrangement)) {
      add('arrangement-not-listed', placement.house, placement.labels);
      return { placement, box: placement.box };
    }
    const candidate = arrangements?.map((arrangement) =>
      arrangementBox(placement.labels, region, arrangement, manifest, options.fontPx ?? 14))
      .find((box) => box.x >= region.x && box.y >= region.y && box.x + box.width <= region.x + region.width &&
        box.y + box.height <= region.y + region.height);
    if (regionManifest && !candidate) add('region-overflow', placement.house, placement.labels);
    return { placement, box: regionManifest ? candidate ?? region : placement.box };
  });
  for (const { placement, box } of boxes) {
    const polygon = manifest.houses[placement.house - 1]?.points;
    if (polygon && ![box, { x: box.x + box.width, y: box.y }, { x: box.x, y: box.y + box.height },
      { x: box.x + box.width, y: box.y + box.height }].every((point) => inside(point, polygon))) {
      add('outside-house', placement.house, placement.labels);
    }
    if (signBoxes.some((signBox) => overlaps(box, signBox))) add('sign-overlap', placement.house, placement.labels);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    if (overlaps(boxes[i].box, boxes[j].box)) add('label-overlap', boxes[i].placement.house,
      [...boxes[i].placement.labels, ...boxes[j].placement.labels]);
  }
  return { ok: diagnostics.length === 0, diagnostics, labels };
}
