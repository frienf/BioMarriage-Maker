import { D1_LAYOUT } from './layouts/d1.ts';
import { D9_LAYOUT } from './layouts/d9.ts';
import { VIMSHOTTARI_DASHA_LAYOUT } from './layouts/vimshottari-dasha.ts';
import { BATCH_2_LAYOUTS } from './layouts/reference-batch-2.ts';

export type KundliChartId = 'd1' | 'd9' | 'vimshottari-dasha' |
  'chandra' | 'surya' | 'd2' | 'd3' | 'd7' | 'd10' | 'd12' | 'd16' |
  'd20' | 'd24' | 'd27' | 'd30' | 'd40' | 'd45' | 'd60';

export type ViewBox = Readonly<{ x: number; y: number; width: number; height: number }>;
export type FrameBounds = Readonly<
  | { measured: false }
  | { measured: true; x: number; y: number; width: number; height: number }
>;
export type Point = Readonly<{ x: number; y: number }>;
export type LineSegment = Readonly<{ from: Point; to: Point }>;
export type HousePolygon = Readonly<{
  id: string;
  points?: readonly Point[];
  labelBounds?: FrameBounds;
}>;
export type SignAnchor = Readonly<{ id: string; house: number; point?: Point; labelBounds?: FrameBounds }>;
export type LagnaAnchor = Readonly<{ id: string; point?: Point }>;
export type PlacementArrangement = 'reference' | 'vertical-stack' | 'compact-horizontal-row';
export type PlacementRegion = Readonly<{
  id: string;
  house?: number;
  bounds?: FrameBounds;
  arrangements?: readonly PlacementArrangement[];
}>;
export type TypographyRatios = Readonly<{
  titleToBody?: number;
  labelToBody?: number;
  lineHeight?: number;
}>;
export type TableColumn = Readonly<{ id: string; widthRatio?: number }>;
export type DashaTimelineBlock = Readonly<{ id: string; bounds?: FrameBounds; labelAnchor?: FrameBounds }>;
export type DashaTimeline = Readonly<{
  axis: 'horizontal' | 'vertical';
  blocks: readonly DashaTimelineBlock[];
  bounds?: FrameBounds;
  tableBounds?: FrameBounds;
  tickPositions?: readonly number[];
}>;

export type KundliLayoutManifest = Readonly<{
  id: KundliChartId;
  referenceFilename: string;
  viewBox: ViewBox;
  aspectRatio: number;
  frameBounds?: FrameBounds;
  outerFrameBounds?: FrameBounds;
  innerFrameBounds?: FrameBounds;
  frameSegments?: readonly LineSegment[];
  sourceHash?: string;
  lineSegments?: readonly LineSegment[];
  houses: readonly HousePolygon[];
  signAnchors?: readonly SignAnchor[];
  lagnaAnchor?: LagnaAnchor;
  placementRegions?: readonly PlacementRegion[];
  typography?: TypographyRatios;
  tableColumns?: readonly TableColumn[];
  tableBounds?: FrameBounds;
  groupingPolicy?: 'inline-degree' | 'vertical-diamond-house';
  dashaTimeline?: DashaTimeline;
}>;

export const KUNDLI_LAYOUT_MANIFESTS: Readonly<Record<KundliChartId, KundliLayoutManifest>> = {
  d1: D1_LAYOUT,
  d9: D9_LAYOUT,
  'vimshottari-dasha': VIMSHOTTARI_DASHA_LAYOUT,
  ...BATCH_2_LAYOUTS
};

export function getKundliLayoutManifest(id: string): KundliLayoutManifest {
  if (!Object.prototype.hasOwnProperty.call(KUNDLI_LAYOUT_MANIFESTS, id)) {
    throw new RangeError(`Unknown Kundli layout manifest: ${id}`);
  }
  return KUNDLI_LAYOUT_MANIFESTS[id as KundliChartId];
}
