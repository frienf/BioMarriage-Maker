import type { HousePolygon, KundliLayoutManifest, LineSegment, Point, SignAnchor } from '../layout-manifest.ts';

const X = 168 / 896;
const Y = 386 / 1200;
const W = 560 / 896;
const H = 461 / 1200;
const p = (x: number, y: number): Point => ({ x: X + x * W, y: Y + y * H });
const q = (from: Point, to: Point): LineSegment => ({ from, to });

const a = p(0, 0), b = p(1, 0), c = p(1, 1), d = p(0, 1);
const t = p(.5, 0), r = p(1, .5), m = p(.5, 1), l = p(0, .5), o = p(.5, .5);
const u = p(.25, .25), v = p(.75, .25), w = p(.75, .75), z = p(.25, .75);
const label = (x: number, y: number, width: number, height: number) =>
  ({ measured: true, x: X + x * W, y: Y + y * H, width: width * W, height: height * H } as const);
const outerFrameBounds = { measured: true, x: X, y: Y, width: W, height: H } as const;
const innerFrameBounds = {
  measured: true, x: 174 / 896, y: 392 / 1200, width: 548 / 896, height: 449 / 1200
} as const;
const innerTopLeft = { x: 174 / 896, y: 392 / 1200 };
const innerTopRight = { x: 722 / 896, y: 392 / 1200 };
const innerBottomRight = { x: 722 / 896, y: 841 / 1200 };
const innerBottomLeft = { x: 174 / 896, y: 841 / 1200 };
const frameSegments: readonly LineSegment[] = [
  q(a, b), q(b, c), q(c, d), q(d, a),
  q(innerTopLeft, innerTopRight), q(innerTopRight, innerBottomRight),
  q(innerBottomRight, innerBottomLeft), q(innerBottomLeft, innerTopLeft)
];

const houses: readonly HousePolygon[] = [
  { id: 'd1-house-1', points: [t, v, o, u], labelBounds: label(.36, .27, .28, .17) },
  { id: 'd1-house-2', points: [a, t, u], labelBounds: label(.10, .08, .23, .12) },
  { id: 'd1-house-3', points: [a, u, l], labelBounds: label(.03, .32, .18, .18) },
  { id: 'd1-house-4', points: [l, u, o, z], labelBounds: label(.10, .38, .23, .17) },
  { id: 'd1-house-5', points: [l, z, d], labelBounds: label(.03, .58, .18, .18) },
  { id: 'd1-house-6', points: [d, z, m], labelBounds: label(.10, .79, .23, .12) },
  { id: 'd1-house-7', points: [m, z, o, w], labelBounds: label(.36, .56, .28, .17) },
  { id: 'd1-house-8', points: [m, w, c], labelBounds: label(.67, .79, .23, .12) },
  { id: 'd1-house-9', points: [c, w, r], labelBounds: label(.79, .58, .18, .18) },
  { id: 'd1-house-10', points: [r, w, o, v], labelBounds: label(.67, .38, .23, .17) },
  { id: 'd1-house-11', points: [r, v, b], labelBounds: label(.79, .32, .18, .18) },
  { id: 'd1-house-12', points: [b, v, t], labelBounds: label(.67, .08, .23, .12) }
];

const lineSegments = [
  q(a, b), q(b, c), q(c, d), q(d, a), q(t, o), q(r, o), q(m, o), q(l, o),
  q(a, o), q(b, o), q(c, o), q(d, o), q(t, u), q(t, v), q(m, z), q(m, w)
];

const signAnchors: readonly SignAnchor[] = Array.from({ length: 12 }, (_, i) => ({
  id: `d1-sign-${i + 1}`,
  house: i + 1,
  point: [p(.5, .08), p(.8, .2), p(.8, .5), p(.8, .8), p(.5, .92), p(.2, .8),
    p(.2, .5), p(.2, .2), p(.42, .42), p(.58, .42), p(.58, .58), p(.42, .58)][i],
  labelBounds: label(
    [.485, .785, .785, .785, .485, .185, .185, .185, .405, .565, .565, .405][i],
    [.055, .15, .475, .775, .895, .775, .475, .15, .395, .395, .555, .555][i],
    [.03, .035, .035, .035, .03, .035, .035, .035, .025, .03, .03, .025][i],
    [.025, .05, .035, .03, .025, .03, .035, .05, .025, .025, .025, .025][i]
  )
}));
const placementRegions = houses.map((house, index) => ({
  id: `d1-placement-${index + 1}`,
  house: index + 1,
  bounds: house.labelBounds,
  arrangements: ['reference', 'vertical-stack', 'compact-horizontal-row'] as const
}));

export const D1_LAYOUT: KundliLayoutManifest = {
  id: 'd1',
  referenceFilename: 'image_84ea0f55.jpg',
  sourceHash: '2EFE7885900EBF0D36DBD89054721A85755CF47D5A6EAA8D990A3418ED45028B',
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
  lagnaAnchor: { id: 'd1-lagna', point: p(.5, .22) },
  typography: { titleToBody: 1.35, labelToBody: 1.15, lineHeight: 1.15 },
  tableBounds: { measured: true, x: 106/896, y: 875/1200, width: 684/896, height: 164/1200 },
  tableColumns: [
    { id: 'graha', widthRatio: .17 }, { id: 'sign', widthRatio: .17 }, { id: 'house', widthRatio: .17 },
    { id: 'degree', widthRatio: .18 }, { id: 'nakshatra', widthRatio: .31 }
  ],
  groupingPolicy: 'inline-degree'
};
