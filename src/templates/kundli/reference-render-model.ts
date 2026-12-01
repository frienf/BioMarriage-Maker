import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import { adaptChartData, type ChartRenderData } from './chart-data-adapter.ts';
import type { BiodataThemeTokens } from './theme-adapter.ts';
import type { KundliChartId, PlacementArrangement } from './layout-manifest.ts';
import { getKundliLayoutManifest } from './layout-manifest.ts';
import { validateChartFit } from './chart-fit-validator.ts';
import {
  CANONICAL_VIEWBOX, estimateLabelWidth, toCanonicalBounds, toCanonicalPoint
} from './geometry.ts';

export type RenderLabel = Readonly<{
  graha: ChartRenderData['planets'][number]['graha'];
  text: string;
  degree?: string;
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
  viewBox: typeof CANONICAL_VIEWBOX;
  preserveAspectRatio: 'xMidYMid meet';
  houses: readonly string[];
  frameSegments: ReadonlyArray<{ from: { x: number; y: number }; to: { x: number; y: number } }>;
  signAnchors: ReadonlyArray<{ id: string; x: number; y: number }>;
  lagnaAnchor?: Readonly<{ x: number; y: number }>;
  placements: readonly RenderPlacement[];
  data: ChartRenderData;
  theme: BiodataThemeTokens;
};

function arrangementChoices(
  placements: readonly { house: number; labels: readonly string[] }[],
  manifest: ReturnType<typeof getKundliLayoutManifest>
): PlacementArrangement[][] {
  const choices = placements.map((placement) => {
    const listed = manifest.placementRegions?.find((region) => region.house === placement.house)?.arrangements ?? [];
    return placement.labels.length > 1 ? [...listed] : listed.slice(0, 1);
  });
  const result: PlacementArrangement[][] = [];
  const visit = (index: number, current: PlacementArrangement[]) => {
    if (index === choices.length) return void result.push([...current]);
    for (const choice of choices[index]) {
      current.push(choice);
      visit(index + 1, current);
      current.pop();
    }
  };
  visit(0, []);
  return result;
}

export function buildReferenceChartRenderModel(
  model: ChartViewModel,
  labels: KundliLabels,
  chartId: Extract<KundliChartId, 'd1' | 'd9'>,
  theme: BiodataThemeTokens
): ReferenceChartRenderModel | undefined {
  const manifest = getKundliLayoutManifest(chartId);
  const data = adaptChartData(model, labels, chartId);
  const basePlacements = data.cells.filter((cell) => cell.grahas.length > 0).map((cell) => ({
    house: cell.house,
    labels: data.planets.filter((planet) => planet.house === cell.house).map((planet) =>
      `${planet.name}${planet.degree === undefined ? '' : ` ${planet.degree}°`}`)
  }));
  if (data.status !== 'available') return undefined;
  for (const fontPx of [7, 5, 3, 2, 1]) {
    for (const arrangements of arrangementChoices(basePlacements, manifest)) {
      const placements = basePlacements.map((placement, index) => ({
        ...placement,
        arrangement: arrangements[index]
      }));
      const fit = validateChartFit(manifest, data, {
        placements, expectedPlanets: data.planets.map((planet) => planet.graha), fontPx
      });
      if (!fit.ok) continue;
      return {
        viewBox: CANONICAL_VIEWBOX,
        preserveAspectRatio: 'xMidYMid meet',
        houses: manifest.houses.map((house) => house.points?.map(toCanonicalPoint).map(({ x, y }) => `${x},${y}`).join(' ') ?? ''),
        frameSegments: (manifest.frameSegments ?? []).map((segment) => ({
          from: toCanonicalPoint(segment.from), to: toCanonicalPoint(segment.to)
        })),
        signAnchors: (manifest.signAnchors ?? []).flatMap((anchor) => anchor.point
          ? [{ id: anchor.id, ...toCanonicalPoint(anchor.point) }] : []),
        lagnaAnchor: manifest.lagnaAnchor?.point ? toCanonicalPoint(manifest.lagnaAnchor.point) : undefined,
        placements: fit.placements.map((placement) => {
          return {
            house: placement.house,
            labels: placement.labels.map((text, index, selected) => {
              const planet = data.planets.find((item) => `${item.name}${item.degree === undefined ? '' : ` ${item.degree}°`}` === text);
              const box = toCanonicalBounds(placement.box);
              const width = estimateLabelWidth(text, placement.fontPx);
              const priorWidth = selected.slice(0, index).reduce((sum, prior) =>
                sum + estimateLabelWidth(prior, placement.fontPx), 0);
              const rowWidth = selected.reduce((sum, item) => sum + estimateLabelWidth(item, placement.fontPx), 0);
              return {
                graha: planet!.graha,
                text: planet!.name,
                degree: planet!.degree === undefined ? undefined : ` ${planet!.degree}°`,
                x: placement.arrangement === 'vertical-stack'
                  ? box.x + box.width / 2
                  : box.x + (box.width - rowWidth) / 2 +
                    priorWidth + width / 2,
                y: placement.arrangement === 'vertical-stack'
                  ? box.y + (box.height - selected.length * 1.25 * placement.fontPx) / 2 +
                    placement.fontPx + index * 1.25 * placement.fontPx
                  : box.y + box.height / 2 + placement.fontPx / 3
              };
            }),
            arrangement: placement.arrangement,
            fontPx: placement.fontPx,
            box: toCanonicalBounds(placement.box),
          };
        }),
        data,
        theme
      };
    }
  }
  return undefined;
}
