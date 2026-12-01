import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import { adaptChartData, type ChartRenderData } from './chart-data-adapter.ts';
import type { BiodataThemeTokens } from './theme-adapter.ts';
import type { KundliChartId, PlacementArrangement } from './layout-manifest.ts';
import { getKundliLayoutManifest } from './layout-manifest.ts';
import { validateChartFit } from './chart-fit-validator.ts';
import {
  CANONICAL_VIEWBOX, toCanonicalBounds, toCanonicalPoint
} from './geometry.ts';

export type RenderLabel = Readonly<{
  graha: ChartRenderData['planets'][number]['graha'];
  text: string;
  degree?: string;
  nakshatra?: number;
  pada?: 1 | 2 | 3 | 4;
  x: number;
  y: number;
}>;

export type RenderPlacement = {
  house: number;
  labels: readonly RenderLabel[];
  arrangement: PlacementArrangement;
  fontPx: number;
  box: ReturnType<typeof toCanonicalBounds>;
};

export type ReferenceChartRenderModel = {
  chartId: KundliChartId;
  sourceHash: string;
  viewBox: typeof CANONICAL_VIEWBOX;
  preserveAspectRatio: 'xMidYMid meet';
  houses: readonly string[];
  frameSegments: ReadonlyArray<{ from: { x: number; y: number }; to: { x: number; y: number } }>;
  signAnchors: ReadonlyArray<{ id: string; house: number; x: number; y: number }>;
  lagnaAnchor?: Readonly<{ x: number; y: number }>;
  placements: readonly RenderPlacement[];
  typography: Readonly<{ bodyPx: number; labelPx: number; titlePx: number; lineHeight: number }>;
  table: Readonly<{
    bounds?: ReturnType<typeof toCanonicalBounds>;
    columns: readonly { id: string; widthRatio: number }[];
  }>;
  groupingPolicy?: ReturnType<typeof getKundliLayoutManifest>['groupingPolicy'];
  data: ChartRenderData;
  theme: BiodataThemeTokens;
};

export function buildReferenceChartRenderModel(
  model: ChartViewModel,
  labels: KundliLabels,
  chartId: Exclude<KundliChartId, 'vimshottari-dasha'>,
  theme: BiodataThemeTokens
): ReferenceChartRenderModel | undefined {
  const manifest = getKundliLayoutManifest(chartId);
  const data = adaptChartData(model, labels, chartId);
  const planetByName = new Map(data.planets.map((planet) => [planet.name, planet]));
  const basePlacements = data.cells.filter((cell) => cell.grahas.length > 0).map((cell) => ({
    house: cell.house,
    labels: cell.grahas.map((graha) => {
      const planet = data.planets.find((item) => item.graha === graha);
      const degree = planet?.degree === undefined ? '' : ` ${planet.degree}°`;
      return `${planet?.name ?? labels.graha[graha].name}${degree}`;
    })
  }));
  if (data.status !== 'available') return undefined;
  const bodyPx = 7;
  for (const fontPx of [bodyPx, 5, 3, 2, 1]) {
    const fit = validateChartFit(manifest, data, {
      placements: basePlacements, expectedPlanets: data.planets.map((planet) => planet.graha), fontPx,
    });
    if (!fit.ok) continue;
    return {
      chartId: manifest.id,
      sourceHash: manifest.sourceHash!,
      viewBox: CANONICAL_VIEWBOX,
      preserveAspectRatio: 'xMidYMid meet',
      houses: manifest.houses.map((house) => house.points?.map(toCanonicalPoint).map(({ x, y }) => `${x},${y}`).join(' ') ?? ''),
      frameSegments: (manifest.frameSegments ?? []).map((segment) => ({
        from: toCanonicalPoint(segment.from), to: toCanonicalPoint(segment.to)
      })),
      signAnchors: (manifest.signAnchors ?? []).flatMap((anchor) => anchor.point
        ? [{ id: anchor.id, house: anchor.house, ...toCanonicalPoint(anchor.point) }] : []),
      lagnaAnchor: manifest.lagnaAnchor?.point ? toCanonicalPoint(manifest.lagnaAnchor.point) : undefined,
      placements: fit.placements.map((placement) => {
          return {
            house: placement.house,
            labels: placement.labels.map((text, index) => {
              const planet = data.planets.find((item) => text.startsWith(item.name));
              const position = toCanonicalPoint(placement.positions[index]);
              return {
                graha: planet!.graha,
                text: planet!.name,
                degree: planet!.degree === undefined ? undefined : ` ${planet!.degree}°`,
                nakshatra: planet!.nakshatra,
                pada: planet!.pada,
                x: position.x,
                y: position.y
              };
            }),
            arrangement: placement.arrangement,
            fontPx: placement.fontPx,
            box: toCanonicalBounds(placement.box),
          };
        }),
      typography: {
        bodyPx: fit.placements[0]?.fontPx ?? fontPx,
        labelPx: (fit.placements[0]?.fontPx ?? fontPx) * (manifest.typography?.labelToBody ?? 1),
        titlePx: (fit.placements[0]?.fontPx ?? fontPx) * (manifest.typography?.titleToBody ?? 1),
        lineHeight: manifest.typography?.lineHeight ?? 1.15
      },
      table: {
        bounds: manifest.tableBounds?.measured ? toCanonicalBounds(manifest.tableBounds) : undefined,
        columns: (manifest.tableColumns ?? []).map((column) => ({
          id: column.id, widthRatio: column.widthRatio ?? 0
        }))
      },
      groupingPolicy: manifest.groupingPolicy,
      data,
      theme
    };
  }
  return undefined;
}
