import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { DocLocale } from '../../lib/biodata.ts';
import { getKundliLayoutManifest, type KundliChartId } from './layout-manifest.ts';
import type { PageTheme } from './page-theme.ts';
import { chartAriaLabel } from '../../lib/kundli/chart-accessibility.ts';
import { buildReferenceChartRenderModel } from './reference-render-model.ts';
import { adaptBiodataTheme } from './theme-adapter.ts';
import { estimateLabelWidth } from './geometry.ts';

export type ReferenceLockedChartProps = {
  model: ChartViewModel;
  labels: KundliLabels;
  theme: PageTheme;
  locale: DocLocale;
  chartId: Extract<KundliChartId, 'd1' | 'd9'>;
};

export function ReferenceLockedChart({ model, labels, theme, locale, chartId }: ReferenceLockedChartProps) {
  const manifest = getKundliLayoutManifest(chartId);
  const renderModel = buildReferenceChartRenderModel(model, labels, chartId, adaptBiodataTheme(theme));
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
           stroke={renderModel.theme.rule} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      })}
      {renderModel.houses.map((house, index) => (
          <polygon key={manifest.houses[index].id} points={house} fill={renderModel.theme.paper} stroke={renderModel.theme.rule}
          strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      ))}
      {renderModel.signAnchors.map((anchor, index) => (
        <text key={anchor.id} data-sign-anchor={anchor.id} x={anchor.x} y={anchor.y}
           textAnchor="middle" fontFamily={renderModel.theme.fontBody} fontSize="18" fill={renderModel.theme.ink}>
          {String(((renderModel.data.lagna?.sign ?? 0) + index) % 12 + 1)}
        </text>
      ))}
      {renderModel.lagnaAnchor && renderModel.data.lagna ? (
        <text data-lagna-marker x={renderModel.lagnaAnchor.x} y={renderModel.lagnaAnchor.y}
           textAnchor="middle" fontFamily={renderModel.theme.fontBody} fontSize="16" fontWeight={renderModel.theme.fontDisplayWeight} fill={renderModel.theme.accent}>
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
             fontFamily={renderModel.theme.fontBody} fontSize={fontPx} fill={renderModel.theme.ink}>
          {planet.name}{planet.degree === undefined ? '' : <tspan data-degree-annotation>{` ${planet.degree}°`}</tspan>}
          </text>
        ));
      })}
    </svg>
  );
}
