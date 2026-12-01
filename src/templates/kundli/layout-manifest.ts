export type KundliChartId = 'd1' | 'd9' | 'vimshottari-dasha';

export type ViewBox = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
}>;

export type FrameBounds = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
}>;

export type Point = Readonly<{ x: number; y: number }>;
export type HousePolygon = Readonly<{
  house: number;
  points: readonly Point[];
}>;
export type SignAnchor = Readonly<{ sign: number; x: number; y: number }>;
export type LagnaAnchor = Readonly<{ x: number; y: number; label: string }>;
export type PlacementRegion = Readonly<{
  name: string;
  bounds: FrameBounds;
}>;
export type TypographyRatios = Readonly<{
  titleToBody: number;
  labelToBody: number;
  lineHeight: number;
}>;
export type TableColumn = Readonly<{
  key: string;
  widthRatio: number;
}>;
export type DashaTimelineBlock = Readonly<{
  name: string;
  bounds: FrameBounds;
}>;
export type DashaTimeline = Readonly<{
  axis: 'horizontal' | 'vertical';
  blocks: readonly DashaTimelineBlock[];
}>;

export type KundliLayoutManifest = Readonly<{
  id: KundliChartId;
  referenceFilename: string;
  viewBox: ViewBox;
  aspectRatio: number;
  frameBounds: FrameBounds;
  houses: readonly HousePolygon[];
  signAnchors: readonly SignAnchor[];
  lagnaAnchor: LagnaAnchor;
  placementRegions: readonly PlacementRegion[];
  typography: TypographyRatios;
  tableColumns: readonly TableColumn[];
  dashaTimeline?: DashaTimeline;
}>;

const viewBox: ViewBox = { x: 0, y: 0, width: 1, height: 1 };
const typography: TypographyRatios = {
  titleToBody: 1.4,
  labelToBody: 0.8,
  lineHeight: 1.2
};
const tableColumns: readonly TableColumn[] = [
  { key: 'name', widthRatio: 0.25 },
  { key: 'sign', widthRatio: 0.2 },
  { key: 'degree', widthRatio: 0.25 },
  { key: 'house', widthRatio: 0.3 }
];
const houses: readonly HousePolygon[] = Array.from({ length: 12 }, (_, index) => ({
  house: index + 1,
  points: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.5, y: 1 }]
}));
const signAnchors: readonly SignAnchor[] = Array.from({ length: 12 }, (_, index) => ({
  sign: index,
  x: 0.5,
  y: 0.5
}));

function chartManifest(
  id: 'd1' | 'd9',
  referenceFilename: string,
  tableHeight: number
): KundliLayoutManifest {
  return {
    id,
    referenceFilename,
    viewBox,
    aspectRatio: 896 / 1200,
    frameBounds: { x: 168 / 896, y: 386 / 1200, width: 560 / 896, height: 461 / 1200 },
    houses,
    signAnchors,
    lagnaAnchor: { x: 0.5, y: 0.5, label: 'Lagna' },
    placementRegions: [
      { name: 'chart', bounds: { x: 168 / 896, y: 386 / 1200, width: 560 / 896, height: 461 / 1200 } },
      { name: 'table', bounds: { x: 106 / 896, y: 875 / 1200, width: 684 / 896, height: tableHeight / 1200 } }
    ],
    typography,
    tableColumns
  };
}

const dashaManifest: KundliLayoutManifest = {
  id: 'vimshottari-dasha',
  referenceFilename: 'image_a2252f5f.jpg',
  viewBox,
  aspectRatio: 896 / 1200,
  frameBounds: { x: 106 / 896, y: 447 / 1200, width: 684 / 896, height: 181 / 1200 },
  houses: [],
  signAnchors: [],
  lagnaAnchor: { x: 0, y: 0, label: 'Lagna' },
  placementRegions: [
    { name: 'timeline', bounds: { x: 106 / 896, y: 447 / 1200, width: 684 / 896, height: 181 / 1200 } },
    { name: 'table', bounds: { x: 106 / 896, y: 772 / 1200, width: 684 / 896, height: 246 / 1200 } }
  ],
  typography,
  tableColumns,
  dashaTimeline: {
    axis: 'horizontal',
    blocks: [{ name: 'mahadasha', bounds: { x: 0, y: 0, width: 1, height: 1 } }]
  }
};

export const KUNDLI_LAYOUT_MANIFESTS: Readonly<Record<KundliChartId, KundliLayoutManifest>> = {
  d1: chartManifest('d1', 'image_84ea0f55.jpg', 164),
  d9: chartManifest('d9', 'image_1fc34701.jpg', 141),
  'vimshottari-dasha': dashaManifest
};

export function getKundliLayoutManifest(id: string): KundliLayoutManifest {
  if (!(id in KUNDLI_LAYOUT_MANIFESTS)) {
    throw new RangeError(`Unknown Kundli layout manifest: ${id}`);
  }
  return KUNDLI_LAYOUT_MANIFESTS[id as KundliChartId];
}
