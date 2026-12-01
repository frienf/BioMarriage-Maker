import { D1_LAYOUT } from './layouts/d1.ts';
import { D9_LAYOUT } from './layouts/d9.ts';

export type KundliChartId = 'd1' | 'd9' | 'vimshottari-dasha';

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
export type SignAnchor = Readonly<{ id: string; point?: Point; labelBounds?: FrameBounds }>;
export type LagnaAnchor = Readonly<{ id: string; point?: Point }>;
export type PlacementRegion = Readonly<{ id: string; bounds?: FrameBounds }>;
export type TypographyRatios = Readonly<{
  titleToBody?: number;
  labelToBody?: number;
  lineHeight?: number;
}>;
export type TableColumn = Readonly<{ id: string; widthRatio?: number }>;
export type DashaTimelineBlock = Readonly<{ id: string; bounds?: FrameBounds }>;
export type DashaTimeline = Readonly<{
  axis: 'horizontal' | 'vertical';
  blocks: readonly DashaTimelineBlock[];
}>;

export type KundliLayoutManifest = Readonly<{
  id: KundliChartId;
  referenceFilename: string;
  viewBox: ViewBox;
  aspectRatio: number;
  frameBounds?: FrameBounds;
  sourceHash?: string;
  lineSegments?: readonly LineSegment[];
  houses: readonly HousePolygon[];
  signAnchors?: readonly SignAnchor[];
  lagnaAnchor?: LagnaAnchor;
  placementRegions?: readonly PlacementRegion[];
  typography?: TypographyRatios;
  tableColumns?: readonly TableColumn[];
  groupingPolicy?: 'inline-degree' | 'vertical-diamond-house';
  dashaTimeline?: DashaTimeline;
}>;

const SOURCE_VIEW_BOX: ViewBox = { x: 0, y: 0, width: 896, height: 1200 };
const SOURCE_ASPECT_RATIO = 896 / 1200;

const houseSlots = (prefix: 'd1' | 'd9'): readonly HousePolygon[] =>
  Array.from({ length: 12 }, (_, index) => ({ id: `${prefix}-house-${index + 1}` }));

const chartManifest = (
  id: 'd1' | 'd9',
  referenceFilename: string
): KundliLayoutManifest => ({
  id,
  referenceFilename,
  viewBox: SOURCE_VIEW_BOX,
  aspectRatio: SOURCE_ASPECT_RATIO,
  houses: houseSlots(id)
});

const dashaManifest: KundliLayoutManifest = {
  id: 'vimshottari-dasha',
  referenceFilename: 'image_a2252f5f.jpg',
  viewBox: SOURCE_VIEW_BOX,
  aspectRatio: SOURCE_ASPECT_RATIO,
  houses: [],
  dashaTimeline: {
    axis: 'horizontal',
    blocks: [{ id: 'mahadasha' }]
  }
};

export const KUNDLI_LAYOUT_MANIFESTS: Readonly<Record<KundliChartId, KundliLayoutManifest>> = {
  d1: D1_LAYOUT,
  d9: D9_LAYOUT,
  'vimshottari-dasha': dashaManifest
};

export function getKundliLayoutManifest(id: string): KundliLayoutManifest {
  if (!Object.prototype.hasOwnProperty.call(KUNDLI_LAYOUT_MANIFESTS, id)) {
    throw new RangeError(`Unknown Kundli layout manifest: ${id}`);
  }
  return KUNDLI_LAYOUT_MANIFESTS[id as KundliChartId];
}
