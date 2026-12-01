import type { HousePolygon, KundliLayoutManifest, LineSegment, Point, SignAnchor } from '../layout-manifest.ts';

const X = 168 / 896;
const Y = 386 / 1200;
const W = 560 / 896;
const H = 461 / 1200;
const p = (x: number, y: number): Point => ({ x: X + x * W, y: Y + y * H });
const q = (from: Point, to: Point): LineSegment => ({ from, to });
const bounds = (x: number, y: number, width: number, height: number) =>
  ({ measured: true, x: X + x * W, y: Y + y * H, width: width * W, height: height * H } as const);
const outerFrameBounds = { measured: true, x: X, y: Y, width: W, height: H } as const;
const innerFrameBounds = {
  measured: true, x: 174 / 896, y: 392 / 1200, width: 548 / 896, height: 449 / 1200
} as const;
const innerTopLeft = { x: 174 / 896, y: 392 / 1200 };
const innerTopRight = { x: 722 / 896, y: 392 / 1200 };
const innerBottomRight = { x: 722 / 896, y: 841 / 1200 };
const innerBottomLeft = { x: 174 / 896, y: 841 / 1200 };

const a = p(0, 0), b = p(1, 0), c = p(1, 1), d = p(0, 1);
const t = p(.5, 0), r = p(1, .5), m = p(.5, 1), l = p(0, .5), o = p(.5, .5);
const nw = p(.25, .25), ne = p(.75, .25), se = p(.75, .75), sw = p(.25, .75);
const frameSegments: readonly LineSegment[] = [
  q(a, b), q(b, c), q(c, d), q(d, a),
  q(innerTopLeft, innerTopRight), q(innerTopRight, innerBottomRight),
  q(innerBottomRight, innerBottomLeft), q(innerBottomLeft, innerTopLeft)
];
const houses: readonly HousePolygon[] = [
  { id: 'd9-house-1', points: [t, ne, o, nw], labelBounds: bounds(.41, .20, .18, .28) },
  { id: 'd9-house-2', points: [a, t, nw], labelBounds: bounds(.08, .08, .2, .16) },
  { id: 'd9-house-3', points: [a, nw, l], labelBounds: bounds(.03, .38, .2, .16) },
  { id: 'd9-house-4', points: [l, nw, o, sw], labelBounds: bounds(.20, .40, .18, .2) },
  { id: 'd9-house-5', points: [l, sw, d], labelBounds: bounds(.05, .67, .2, .16) },
  { id: 'd9-house-6', points: [d, sw, m], labelBounds: bounds(.28, .82, .2, .12) },
  { id: 'd9-house-7', points: [m, sw, o, se], labelBounds: bounds(.41, .58, .18, .2) },
  { id: 'd9-house-8', points: [m, se, c], labelBounds: bounds(.67, .82, .2, .12) },
  { id: 'd9-house-9', points: [c, se, r], labelBounds: bounds(.77, .67, .2, .16) },
  { id: 'd9-house-10', points: [r, se, o, ne], labelBounds: bounds(.62, .40, .2, .2) },
  { id: 'd9-house-11', points: [r, ne, b], labelBounds: bounds(.77, .38, .2, .16) },
  { id: 'd9-house-12', points: [b, ne, t], labelBounds: bounds(.62, .08, .2, .16) }
];
const lineSegments: readonly LineSegment[] = [
  q(a, b), q(b, c), q(c, d), q(d, a), q(t, o), q(r, o), q(m, o), q(l, o),
  q(a, o), q(b, o), q(c, o), q(d, o), q(t, nw), q(t, ne), q(m, sw), q(m, se)
];
const signAnchors: readonly SignAnchor[] = Array.from({ length: 12 }, (_, i) => ({
  id: `d9-sign-${i + 1}`,
  house: i + 1,
  point: [p(.5, .07), p(.83, .2), p(.83, .5), p(.83, .8), p(.5, .93), p(.17, .8),
    p(.17, .5), p(.17, .2), p(.44, .38), p(.56, .38), p(.56, .62), p(.44, .62)][i],
  labelBounds: bounds(
    [.485, .815, .815, .815, .485, .165, .165, .165, .425, .545, .545, .425][i],
    [.045, .175, .475, .775, .905, .775, .475, .175, .355, .355, .595, .595][i],
    [.03, .035, .035, .035, .03, .035, .035, .035, .025, .025, .025, .025][i],
    [.025, .03, .035, .03, .03, .03, .035, .03, .025, .025, .025, .025][i]
  )
}));
const placementRegions = houses.map((house, index) => ({
  id: `d9-placement-${index + 1}`,
  house: index + 1,
  bounds: house.labelBounds,
  arrangements: ['vertical-stack', 'compact-horizontal-row'] as const
}));

export const D9_LAYOUT: KundliLayoutManifest = {
  id: 'd9',
  referenceFilename: 'image_1fc34701.jpg',
  sourceHash: '12A3B9977503ACCA4361A647A4E63DAEEDB6D89A637DC5579BB1A0DE234842D7',
  viewBox: { x: 0, y: 0, width: 896, height: 1200 },
  aspectRatio: 896 / 1200,
  frameBounds: outerFrameBounds,
  outerFrameBounds,
  innerFrameBounds,
  frameSegments,
  houses,
  lineSegments,
  signAnchors,
  placementRegions,
  lagnaAnchor: { id: 'd9-lagna', point: p(.5, .23) },
  typography: { titleToBody: 1.35, labelToBody: 1.2, lineHeight: 1.2 },
  tableBounds: { measured: true, x: 106/896, y: 875/1200, width: 684/896, height: 164/1200 },
  tableColumns: [
    { id: 'graha', widthRatio: 1 / 6 }, { id: 'sign', widthRatio: 1 / 6 }, { id: 'house', widthRatio: 1 / 6 },
    { id: 'graha-2', widthRatio: 1 / 6 }, { id: 'sign-2', widthRatio: 1 / 6 }, { id: 'house-2', widthRatio: 1 / 6 }
  ],
  groupingPolicy: 'vertical-diamond-house'
};
