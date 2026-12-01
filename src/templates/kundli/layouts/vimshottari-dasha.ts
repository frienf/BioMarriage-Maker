import type { KundliLayoutManifest } from '../layout-manifest.ts';

const measured = (x: number, y: number, width: number, height: number) =>
  ({ measured: true, x: x / 896, y: y / 1200, width: width / 896, height: height / 1200 } as const);

const timelineBounds = measured(108, 451, 680, 174);
const tableBounds = measured(108, 650, 680, 220);
const labels = [
  measured(108, 451, 82, 174),
  measured(190, 451, 82, 174),
  measured(272, 451, 156, 174),
  measured(428, 451, 62, 174),
  measured(490, 451, 94, 174),
  measured(584, 451, 72, 174),
  measured(656, 451, 132, 174)
];

export const VIMSHOTTARI_DASHA_LAYOUT: KundliLayoutManifest = {
  id: 'vimshottari-dasha',
  referenceFilename: 'image_a2252f5f.jpg',
  sourceHash: '57CE53E3479E0EFB1CC40B6B2ECD54E07D880A073671990173F4698800D251FA',
  viewBox: { x: 0, y: 0, width: 896, height: 1200 },
  aspectRatio: 896 / 1200,
  houses: [],
  frameBounds: timelineBounds,
  typography: { titleToBody: 1.5, labelToBody: 1.25, lineHeight: 1.15 },
  tableColumns: [
    { id: 'period', widthRatio: 0.39 },
    { id: 'start', widthRatio: 0.21 },
    { id: 'end', widthRatio: 0.21 },
    { id: 'duration', widthRatio: 0.19 }
  ],
  dashaTimeline: {
    axis: 'horizontal',
    bounds: timelineBounds,
    tableBounds,
    tickPositions: [0, 0.12, 0.24, 0.47, 0.56, 0.70, 0.80, 1],
    blocks: ['mercury', 'ketu', 'venus', 'sun', 'moon', 'mars', 'rahu']
      .map((id, index) => ({ id, bounds: labels[index], labelAnchor: labels[index] }))
  }
};
