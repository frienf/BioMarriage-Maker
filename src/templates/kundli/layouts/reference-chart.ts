import type { HousePolygon, KundliLayoutManifest, Point, SignAnchor } from '../layout-manifest.ts';

type ReferenceSpec = {
  id: KundliLayoutManifest['id'];
  referenceFilename: string;
  sourceHash: string;
  variant: number;
  groupingPolicy: 'inline-degree' | 'vertical-diamond-house';
};

const chart = (x: number, y: number): Point => ({ x: x / 896, y: y / 1200 });
const measured = (x: number, y: number, w: number, h: number) =>
  ({ measured: true, x: x / 896, y: y / 1200, width: w / 896, height: h / 1200 } as const);

export function createReferenceChartLayout(spec: ReferenceSpec): KundliLayoutManifest {
  const x = 168 + spec.variant, y = 386, w = 560 - spec.variant * 2, h = 461;
  const p = (u: number, v: number) => chart(x + u * w, y + v * h);
  const [a, b, c, d] = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)];
  const [t, r, m, l, o] = [p(.5, 0), p(1, .5), p(.5, 1), p(0, .5), p(.5, .5)];
  const [nw, ne, se, sw] = [p(.25, .25), p(.75, .25), p(.75, .75), p(.25, .75)];
  const q = (from: Point, to: Point) => ({ from, to });
  const houses: readonly HousePolygon[] = [
    [t, ne, o, nw], [a, t, nw], [a, nw, l], [l, nw, o, sw], [l, sw, d], [d, sw, m],
    [m, sw, o, se], [m, se, c], [c, se, r], [r, se, o, ne], [r, ne, b], [b, ne, t]
  ].map((points, i) => ({ id: `${spec.id}-house-${i + 1}`, points, labelBounds: measured(
    x + ([.36, .1, .03, .1, .03, .1, .36, .67, .79, .67, .79, .67][i] * w),
    y + ([.27, .08, .32, .38, .58, .79, .56, .79, .58, .38, .32, .08][i] * h),
    ([.28, .23, .18, .23, .18, .23, .28, .23, .18, .23, .18, .23][i] * w),
    ([.17, .12, .18, .17, .18, .12, .17, .12, .18, .17, .18, .12][i] * h)
  ) }));
  const signPoints = [.5, .8, .8, .8, .5, .2, .2, .2, .42, .58, .58, .42];
  const signY = [.08, .2, .5, .8, .92, .8, .5, .2, .42, .42, .58, .58];
  const signAnchors: readonly SignAnchor[] = signPoints.map((u, i) => ({
    id: `${spec.id}-sign-${i + 1}`, house: i + 1, point: p(u, signY[i]),
    labelBounds: measured(x + u * w - 14, y + signY[i] * h - 14, 28, 28)
  }));
  const lineSegments = [
    q(a, b), q(b, c), q(c, d), q(d, a), q(t, o), q(r, o), q(m, o), q(l, o),
    q(a, o), q(b, o), q(c, o), q(d, o), q(t, nw), q(t, ne), q(m, sw), q(m, se)
  ];
  const frameSegments = [q(a, b), q(b, c), q(c, d), q(d, a)];
  return {
    id: spec.id, referenceFilename: spec.referenceFilename, sourceHash: spec.sourceHash,
    viewBox: { x: 0, y: 0, width: 896, height: 1200 }, aspectRatio: 896 / 1200,
    frameBounds: measured(x, y, w, h), outerFrameBounds: measured(x, y, w, h),
    innerFrameBounds: measured(x + 6, y + 6, w - 12, h - 12), frameSegments,
    houses, lineSegments, signAnchors, lagnaAnchor: { id: `${spec.id}-lagna`, point: p(.5, .22) },
    placementRegions: houses.map((house, i) => ({
      id: `${spec.id}-placement-${i + 1}`, house: i + 1, bounds: house.labelBounds,
      arrangements: ['reference', 'vertical-stack', 'compact-horizontal-row'] as const
    })),
    typography: { titleToBody: 1.35, labelToBody: 1.15 + spec.variant / 100, lineHeight: 1.15 },
    tableColumns: [{ id: 'graha', widthRatio: .17 }, { id: 'sign', widthRatio: .17 },
      { id: 'house', widthRatio: .17 }, { id: 'degree', widthRatio: .18 }, { id: 'nakshatra', widthRatio: .31 }],
    groupingPolicy: spec.groupingPolicy
  };
}
