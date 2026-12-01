import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { DocLocale } from '../../lib/biodata.ts';
import { adaptChartData } from './chart-data-adapter.ts';
import { adaptBiodataTheme } from './theme-adapter.ts';
import { getKundliLayoutManifest, type FrameBounds, type KundliChartId, type Point, type PlacementArrangement } from './layout-manifest.ts';
import { validateChartFit } from './chart-fit-validator.ts';
import type { PageTheme } from './page-theme.ts';
import { chartAriaLabel } from '../../lib/kundli/chart-accessibility.ts';
import { estimateLabelWidth, toCanonicalBounds, toCanonicalPoint } from './geometry.ts';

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

export function ReferenceLockedChart({ model, labels, theme, locale, chartId }: ReferenceLockedChartProps) {
  const manifest = getKundliLayoutManifest(chartId);
  const data = adaptChartData(model, labels, chartId);
  const tokens = adaptBiodataTheme(theme);
  const placements = data.cells.filter((cell) => cell.grahas.length > 0).map((cell) => ({
    house: cell.house,
    labels: data.planets.filter((planet) => planet.house === cell.house).map((planet) => planet.name),
    box: { x: 0, y: 0, width: 0, height: 0 }
  }));
  const fitCandidates = [7, 5, 3, 2, 1].map((fontPx) => ({
    fontPx,
    result: validateChartFit(manifest, data, {
      placements, expectedPlanets: data.planets.map((planet) => planet.graha), fontPx
    })
  }));
  const selected = fitCandidates.find((candidate) => candidate.result.ok);
  if (data.status !== 'available' || !selected) {
    return <p role="status" data-chart-unavailable>{labels.ui.chartUnavailable}</p>;
  }

  return (
    <svg role="img" aria-label={chartAriaLabel(model, labels)}
      viewBox={`${manifest.viewBox.x} ${manifest.viewBox.y} ${manifest.viewBox.width} ${manifest.viewBox.height}`}
      preserveAspectRatio="xMidYMid meet" width="440" height="440">
      {manifest.frameSegments?.map((segment, index) => {
        const from = point(segment.from), to = point(segment.to);
        return <line key={`frame-${index}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
          stroke={tokens.rule} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      })}
      {manifest.houses.map((house) => (
        <polygon key={house.id} points={points(house.points ?? [])} fill={tokens.paper} stroke={tokens.rule}
          strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      ))}
      {manifest.signAnchors?.map((anchor, index) => anchor.point ? (
        <text key={anchor.id} data-sign-anchor={anchor.id} x={point(anchor.point).x} y={point(anchor.point).y}
          textAnchor="middle" fontFamily={tokens.fontBody} fontSize="18" fill={tokens.ink}>
          {String(((data.lagna?.sign ?? 0) + index) % 12 + 1)}
        </text>
      ) : null)}
      {manifest.lagnaAnchor?.point && data.lagna ? (
        <text data-lagna-marker x={point(manifest.lagnaAnchor.point).x} y={point(manifest.lagnaAnchor.point).y}
          textAnchor="middle" fontFamily={tokens.fontBody} fontSize="16" fontWeight={tokens.fontDisplayWeight} fill={tokens.accent}>
          {labels.ascAbbr}
        </text>
      ) : null}
      {data.cells.map((cell) => {
        const region = measured(manifest.placementRegions?.find((item) => item.house === cell.house)?.bounds);
        if (!region || cell.grahas.length === 0) return null;
        const planets = data.planets.filter((planet) => planet.house === cell.house);
        const labelsForFit = planets.map((planet) => planet.name);
        const fontPx = selected.fontPx;
        const arrangement = manifest.placementRegions?.find((item) => item.house === cell.house)?.arrangements?.find(
          (candidate) => placementBox(labelsForFit, region, candidate, selected.fontPx, manifest.viewBox.height, manifest.viewBox.width)
        );
        const fitBox = placementBox(labelsForFit, region, arrangement ?? 'reference', selected.fontPx,
          manifest.viewBox.height, manifest.viewBox.width);
        if (!fitBox) return null;
        const box = toCanonicalBounds(fitBox);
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
