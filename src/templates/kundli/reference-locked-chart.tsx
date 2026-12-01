import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { DocLocale } from '../../lib/biodata.ts';
import { adaptChartData } from './chart-data-adapter.ts';
import { adaptBiodataTheme } from './theme-adapter.ts';
import { getKundliLayoutManifest, type FrameBounds, type KundliChartId, type Point } from './layout-manifest.ts';
import { validateChartFit } from './chart-fit-validator.ts';
import type { PageTheme } from './page-theme.ts';
import { chartAriaLabel } from '../../lib/kundli/chart-accessibility.ts';

export type ReferenceLockedChartProps = {
  model: ChartViewModel;
  labels: KundliLabels;
  theme: PageTheme;
  locale: DocLocale;
  chartId: Extract<KundliChartId, 'd1' | 'd9'>;
};

const points = (value: readonly Point[]) => value.map(({ x, y }) => `${x},${y}`).join(' ');
const measured = (bounds: FrameBounds | undefined) => bounds?.measured ? bounds : undefined;

export function ReferenceLockedChart({ model, labels, theme, locale, chartId }: ReferenceLockedChartProps) {
  const manifest = getKundliLayoutManifest(chartId);
  const data = adaptChartData(model, labels, chartId);
  const tokens = adaptBiodataTheme(theme);
  const placements = data.cells.filter((cell) => cell.grahas.length > 0).map((cell) => ({
    house: cell.house,
    labels: data.planets.filter((planet) => planet.house === cell.house).map((planet) => planet.name),
    arrangement: 'vertical-stack' as const,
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
      {manifest.frameSegments?.map((segment, index) => (
        <line key={`frame-${index}`} x1={segment.from.x} y1={segment.from.y} x2={segment.to.x} y2={segment.to.y}
          stroke={tokens.rule} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      ))}
      {manifest.houses.map((house) => (
        <polygon key={house.id} points={points(house.points ?? [])} fill={tokens.paper} stroke={tokens.rule}
          strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      ))}
      {manifest.signAnchors?.map((anchor, index) => anchor.point ? (
        <text key={anchor.id} data-sign-anchor={anchor.id} x={anchor.point.x} y={anchor.point.y}
          textAnchor="middle" fontFamily={tokens.fontBody} fontSize="18" fill={tokens.ink}>
          {String(((data.lagna?.sign ?? 0) + index) % 12 + 1)}
        </text>
      ) : null)}
      {manifest.lagnaAnchor?.point && data.lagna ? (
        <text data-lagna-marker x={manifest.lagnaAnchor.point.x} y={manifest.lagnaAnchor.point.y}
          textAnchor="middle" fontFamily={tokens.fontBody} fontSize="16" fontWeight={tokens.fontDisplayWeight} fill={tokens.accent}>
          {labels.ascAbbr}
        </text>
      ) : null}
      {data.cells.map((cell) => {
        const region = measured(manifest.placementRegions?.find((item) => item.house === cell.house)?.bounds);
        if (!region || cell.grahas.length === 0) return null;
        const planets = data.planets.filter((planet) => planet.house === cell.house);
        const fontPx = selected.fontPx;
        const lineHeight = 1.25 * fontPx;
        const top = region.y! + (region.height! - planets.length * lineHeight) / 2 + fontPx;
        return planets.map((planet, index) => (
          <text key={`${chartId}-${planet.graha}`} data-planet-label={planet.graha}
            x={region.x! + region.width! / 2} y={top + index * lineHeight} textAnchor="middle"
            fontFamily={tokens.fontBody} fontSize={fontPx} fill={tokens.ink}>
          {planet.name}{planet.degree === undefined ? '' : <tspan data-degree-annotation>{` ${planet.degree}°`}</tspan>}
          </text>
        ));
      })}
    </svg>
  );
}
