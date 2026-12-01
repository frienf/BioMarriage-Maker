import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import { adaptChartData, type ChartRenderData } from './chart-data-adapter.ts';
import { adaptBiodataTheme, type BiodataThemeTokens } from './theme-adapter.ts';
import type { KundliChartId, PlacementArrangement, FrameBounds } from './layout-manifest.ts';
import { getKundliLayoutManifest } from './layout-manifest.ts';
import { validateChartFit } from './chart-fit-validator.ts';
import type { PageTheme } from './page-theme.ts';
import {
  CANONICAL_VIEWBOX, estimateLabelWidth, toCanonicalBounds, toCanonicalPoint
} from './geometry.ts';

export type RenderPlacement = {
  house: number;
  arrangement: PlacementArrangement;
  fontPx: number;
  box: ReturnType<typeof toCanonicalBounds>;
  planets: ChartRenderData['planets'];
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

const measured = (bounds: FrameBounds | undefined) => bounds?.measured ? bounds : undefined;

function placementBox(labels: readonly string[], region: Extract<FrameBounds, { measured: true }> | undefined,
  arrangement: PlacementArrangement, fontPx: number, manifestHeight: number, manifestWidth: number) {
  if (!region) return undefined;
  const lineHeight = 1.25 * fontPx / manifestHeight;
  const widths = labels.map((label) => estimateLabelWidth(label, fontPx) / manifestWidth);
  if (arrangement === 'vertical-stack') {
    const height = labels.length * lineHeight;
    const width = Math.max(...widths, 0);
    return { x: region.x + (region.width - width) / 2, y: region.y + (region.height - height) / 2, width, height };
  }
  const width = widths.reduce((sum, value) => sum + value, 0) +
    Math.max(0, labels.length - 1) * .3 * fontPx / manifestWidth;
  return { x: region.x + (region.width - width) / 2, y: region.y + (region.height - lineHeight) / 2, width, height: lineHeight };
}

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
  theme: BiodataThemeTokens | PageTheme
): ReferenceChartRenderModel | undefined {
  const manifest = getKundliLayoutManifest(chartId);
  const data = adaptChartData(model, labels, chartId);
  const tokens = 'frame' in theme ? adaptBiodataTheme(theme) : theme;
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
        arrangement: arrangements[index],
        box: { x: 0, y: 0, width: 0, height: 0 }
      }));
      if (!validateChartFit(manifest, data, {
        placements, expectedPlanets: data.planets.map((planet) => planet.graha), fontPx
      }).ok) continue;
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
        placements: placements.map((placement) => {
          const region = measured(manifest.placementRegions?.find((item) => item.house === placement.house)?.bounds);
          const fitBox = placementBox(placement.labels, region, placement.arrangement, fontPx,
            manifest.viewBox.height, manifest.viewBox.width);
          return {
            house: placement.house,
            arrangement: placement.arrangement,
            fontPx,
            box: toCanonicalBounds(fitBox!),
            planets: data.planets.filter((planet) => planet.house === placement.house)
          };
        }),
        data,
        theme: tokens
      };
    }
  }
  return undefined;
}
