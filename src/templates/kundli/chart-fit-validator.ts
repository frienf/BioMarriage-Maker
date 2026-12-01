import type { ChartRenderData } from './chart-data-adapter.ts';
import type { FrameBounds, KundliLayoutManifest, Point, PlacementArrangement } from './layout-manifest.ts';
import { arrangementPlacement } from './placement-geometry.ts';

export type FitBox = Readonly<{ x: number; y: number; width: number; height: number }>;
export type FitPlacement = Readonly<{
  house: number;
  labels: readonly string[];
  box?: FitBox;
  arrangement?: PlacementArrangement;
}>;
export type SelectedFitPlacement = Readonly<{
  house: number;
  labels: readonly string[];
  box: FitBox;
  arrangement: PlacementArrangement;
  fontPx: number;
  positions: readonly { x: number; y: number }[];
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
}>;
export type ChartFitResult = Readonly<{
  ok: true;
  diagnostics: readonly FitDiagnostic[];
  labels: readonly string[];
  placements: readonly SelectedFitPlacement[];
}> | Readonly<{
  ok: false;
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

function within(box: FitBox, region: FitBox): boolean {
  return box.x >= region.x && box.y >= region.y &&
    box.x + box.width <= region.x + region.width &&
    box.y + box.height <= region.y + region.height;
}

function shifted(candidate: { box: FitBox; positions: readonly { x: number; y: number }[] },
  region: FitBox, dx: number, dy: number) {
  const box = { ...candidate.box, x: candidate.box.x + dx, y: candidate.box.y + dy };
  return {
    box,
    positions: candidate.positions.map((position) => ({ x: position.x + dx, y: position.y + dy }))
  };
}

function insideHouse(box: FitBox, polygon: readonly Point[] | undefined, strict = false): boolean {
  if (!polygon) return true;
  if (strict) return [box, { x: box.x + box.width, y: box.y },
    { x: box.x, y: box.y + box.height },
    { x: box.x + box.width, y: box.y + box.height }]
    .every((point) => inside(point, polygon));
  // Measured label regions intentionally include line-box whitespace around the
  // glyph anchor; validate the rendered anchor region's centre, not its CSS box
  // corners, against the house polygon.
  return inside({ x: box.x + box.width / 2, y: box.y + box.height / 2 }, polygon);
}

export function validateChartFit(
  manifest: KundliLayoutManifest,
  data: ChartRenderData,
  options: ChartFitOptions = {}
): ChartFitResult {
  const labels = data.planets.map((planet) => planet.name);
  const diagnostics: FitDiagnostic[] = [];
  const add = (reason: string, house: number | 'global' = 'global', affected: readonly string[] = labels) =>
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
    if (anchor && (anchor.x !== point.x || anchor.y !== point.y)) {
      add('anchor-drift');
    }
  }
  for (const planet of options.expectedPlanets ?? []) {
    if (!data.planets.some((item) => item.graha === planet || item.name === planet || item.abbr === planet)) {
      add('missing-planet', 'global', [planet]);
    }
  }

  const explicit: readonly FitPlacement[] = options.placements ?? [];
  const placements: readonly FitPlacement[] = explicit.length ? explicit : data.cells.flatMap((cell) => {
    if (cell.grahas.length === 0) return [];
    const cellLabels = data.planets.filter((planet) => planet.house === cell.house).map((planet) => planet.name);
    return cellLabels.length ? [{ house: cell.house, labels: cellLabels as readonly string[], arrangement: undefined }] : [];
  });
  const signBoxes = (manifest.signAnchors ?? []).flatMap((anchor) => {
    const box = measured(anchor.labelBounds);
    return box ? [{ house: anchor.house, box }] : [];
  });
  const boxes = placements.flatMap((placement) => {
    const regionManifest = manifest.placementRegions?.find((item) => item.house === placement.house);
    if (!regionManifest) {
      add('manifest-missing-placement-region', placement.house, placement.labels);
      return [];
    }
    const region = measured(regionManifest.bounds);
    if (!region) {
      add('manifest-missing-region-bounds', placement.house, placement.labels);
      return [];
    }
    if (!regionManifest.arrangements?.length) {
      add('manifest-missing-arrangements', placement.house, placement.labels);
      return [];
    }
    if (placement.arrangement && !regionManifest.arrangements.includes(placement.arrangement)) {
      add('arrangement-not-listed', placement.house, placement.labels);
      return [];
    }
    const preferred = manifest.groupingPolicy === 'vertical-diamond-house'
      ? ['vertical-stack', 'reference', 'compact-horizontal-row'] as const
      : ['reference', 'compact-horizontal-row', 'vertical-stack'] as const;
    const listed = preferred.filter((item) => regionManifest.arrangements!.includes(item));
    const arrangements = placement.arrangement ? [placement.arrangement] : listed;
    let outsideHouse = false;
    let overlapsSign = false;
    for (const arrangement of arrangements) {
      const candidate = arrangementPlacement(placement.labels, region, arrangement, manifest.viewBox, options.fontPx ?? 14);
      const horizontal = Math.max(0, region.width - candidate.box.width);
      const vertical = Math.max(0, region.height - candidate.box.height);
      for (const bounded of [
        candidate,
        shifted(candidate, region, -horizontal / 2, 0),
        shifted(candidate, region, horizontal / 2, 0),
        shifted(candidate, region, 0, -vertical / 2),
        shifted(candidate, region, 0, vertical / 2)
      ]) {
        if (!within(bounded.box, region)) continue;
        if (!insideHouse(bounded.box, manifest.houses[placement.house - 1]?.points,
          manifest.id === 'd1' || manifest.id === 'd9')) {
          outsideHouse = true;
          continue;
        }
        if (!placement.arrangement && signBoxes.some((sign) => overlaps(bounded.box, sign.box))) {
          overlapsSign = true;
          continue;
        }
        return [{ placement, box: bounded.box, arrangement, positions: bounded.positions }];
      }
    }
    add(outsideHouse ? 'outside-house' : overlapsSign ? 'sign-overlap' : 'region-overflow',
      placement.house, placement.labels);
    return [];
  });
  for (const { placement, box } of boxes)
    for (const sign of signBoxes)
      if (overlaps(box, sign.box)) add('sign-overlap', placement.house, placement.labels);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
     if (overlaps(boxes[i].box, boxes[j].box)) {
      add('label-overlap', boxes[i].placement.house,
        [...boxes[i].placement.labels, ...boxes[j].placement.labels]);
    }
  }
  return diagnostics.length === 0
     ? { ok: true, diagnostics, labels, placements: boxes.map(({ placement, box, arrangement, positions }) => ({
      house: placement.house,
      labels: [...placement.labels],
      box,
      arrangement,
       fontPx: options.fontPx ?? 14,
       positions
    })) }
    : { ok: false, diagnostics, labels };
}
