import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { DocLocale } from '../../lib/biodata.ts';
import { adaptChartData, type ChartRenderData } from './chart-data-adapter.ts';
import { adaptBiodataTheme } from './theme-adapter.ts';
import { getKundliLayoutManifest, type FrameBounds, type KundliChartId, type Point, type PlacementArrangement } from './layout-manifest.ts';
import { validateChartFit } from './chart-fit-validator.ts';
import type { PageTheme } from './page-theme.ts';
import { chartAriaLabel } from '../../lib/kundli/chart-accessibility.ts';
import { CANONICAL_VIEWBOX, estimateLabelWidth, toCanonicalBounds, toCanonicalPoint } from './geometry.ts';

export type ReferenceLockedChartProps = {
  model: ChartViewModel;
  labels: KundliLabels;
  theme: PageTheme;
  locale: DocLocale;
  chartId: Extract<KundliChartId, 'd1' | 'd9'>;
};

const point = toCanonicalPoint;
const points = (value: readonly Point[]) => value.map(point).map(({ x, y }) => `${x},${y}`).join(' ');
const measured = (bounds: FrameBounds | undefined) => bounds?.measured ? bounds : undefined;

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
};

function placementBox(labels: readonly string[], region: Extract<FrameBounds, { measured: true }> | undefined, arrangement: PlacementArrangement,
  fontPx: number, manifestHeight: number, manifestWidth: number) {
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
    if (index === choices.length) {
      result.push([...current]);
      return;
    }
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
  model: ChartViewModel, labels: KundliLabels, chartId: Extract<KundliChartId, 'd1' | 'd9'>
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
        arrangement: arrangements[index],
        box: { x: 0, y: 0, width: 0, height: 0 }
      }));
      const result = validateChartFit(manifest, data, {
        placements, expectedPlanets: data.planets.map((planet) => planet.graha), fontPx
      });
      if (!result.ok) continue;
      return {
        viewBox: CANONICAL_VIEWBOX,
        preserveAspectRatio: 'xMidYMid meet',
        houses: manifest.houses.map((house) => points(house.points ?? [])),
        frameSegments: (manifest.frameSegments ?? []).map((segment) => ({
          from: point(segment.from), to: point(segment.to)
        })),
        signAnchors: (manifest.signAnchors ?? []).flatMap((anchor) => anchor.point
          ? [{ id: anchor.id, ...point(anchor.point) }] : []),
        lagnaAnchor: manifest.lagnaAnchor?.point ? point(manifest.lagnaAnchor.point) : undefined,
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
        data
      };
    }
  }
  return undefined;
}

export function ReferenceLockedChart({ model, labels, theme, locale, chartId }: ReferenceLockedChartProps) {
  const manifest = getKundliLayoutManifest(chartId);
  const renderModel = buildReferenceChartRenderModel(model, labels, chartId);
  const tokens = adaptBiodataTheme(theme);
  if (!renderModel) {
    return <p role="status" data-chart-unavailable>{labels.ui.chartUnavailable}</p>;
  }

  return (
    <svg role="img" aria-label={chartAriaLabel(model, labels)}
      viewBox={`${renderModel.viewBox.x} ${renderModel.viewBox.y} ${renderModel.viewBox.width} ${renderModel.viewBox.height}`}
      preserveAspectRatio={renderModel.preserveAspectRatio} width="440" height="440">
      {renderModel.frameSegments.map((segment, index) => {
        const from = segment.from, to = segment.to;
        return <line key={`frame-${index}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
          stroke={tokens.rule} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      })}
      {renderModel.houses.map((house, index) => (
        <polygon key={manifest.houses[index].id} points={house} fill={tokens.paper} stroke={tokens.rule}
          strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      ))}
      {renderModel.signAnchors.map((anchor, index) => (
        <text key={anchor.id} data-sign-anchor={anchor.id} x={anchor.x} y={anchor.y}
          textAnchor="middle" fontFamily={tokens.fontBody} fontSize="18" fill={tokens.ink}>
          {String(((renderModel.data.lagna?.sign ?? 0) + index) % 12 + 1)}
        </text>
      ))}
      {renderModel.lagnaAnchor && renderModel.data.lagna ? (
        <text data-lagna-marker x={renderModel.lagnaAnchor.x} y={renderModel.lagnaAnchor.y}
          textAnchor="middle" fontFamily={tokens.fontBody} fontSize="16" fontWeight={tokens.fontDisplayWeight} fill={tokens.accent}>
          {labels.ascAbbr}
        </text>
      ) : null}
      {renderModel.placements.flatMap((placement) => {
        const { box, planets, fontPx, arrangement } = placement;
        const lineHeight = 1.25 * fontPx;
        const top = box.y + (box.height - planets.length * lineHeight) / 2 + fontPx;
        const rowWidth = planets.reduce((sum, planet) => sum + estimateLabelWidth(
          `${planet.name}${planet.degree === undefined ? '' : ` ${planet.degree}°`}`, fontPx), 0);
        return planets.map((planet, index) => (
          <text key={`${chartId}-${planet.graha}`} data-planet-label={planet.graha}
            x={arrangement === 'vertical-stack' ? box.x + box.width / 2 :
              box.x + (box.width - rowWidth) / 2 + planets.slice(0, index).reduce((sum, prior) =>
                sum + estimateLabelWidth(`${prior.name}${prior.degree === undefined ? '' : ` ${prior.degree}°`}`, fontPx), 0) +
              estimateLabelWidth(`${planet.name}${planet.degree === undefined ? '' : ` ${planet.degree}°`}`, fontPx) / 2}
            y={arrangement === 'vertical-stack' ? top + index * lineHeight : box.y + box.height / 2 + fontPx / 3}
            textAnchor="middle"
            fontFamily={tokens.fontBody} fontSize={fontPx} fill={tokens.ink}>
          {planet.name}{planet.degree === undefined ? '' : <tspan data-degree-annotation>{` ${planet.degree}°`}</tspan>}
          </text>
        ));
      })}
    </svg>
  );
}
