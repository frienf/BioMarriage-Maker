import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { DocLocale } from '../../lib/biodata.ts';
import { getKundliLayoutManifest, type KundliChartId } from './layout-manifest.ts';
import type { PageTheme } from './page-theme.ts';
import { chartAriaLabel } from '../../lib/kundli/chart-accessibility.ts';
import { buildReferenceChartRenderModel } from './reference-render-model.ts';
import { adaptBiodataTheme } from './theme-adapter.ts';
import { REFERENCE_CHART_SIZE } from './chart-layout.ts';
import { signOfHouse } from './geometry.ts';

export type ReferenceLockedChartProps = {
  model: ChartViewModel;
  labels: KundliLabels;
  theme: PageTheme;
  locale: DocLocale;
  chartId: Exclude<KundliChartId, 'vimshottari-dasha'>;
};

export function ReferenceLockedChart({ model, labels, theme, locale, chartId }: ReferenceLockedChartProps) {
  const manifest = getKundliLayoutManifest(chartId);
  const renderModel = buildReferenceChartRenderModel(model, labels, chartId, adaptBiodataTheme(theme));
  if (!renderModel) {
    return <p role="status" data-chart-unavailable>{labels.ui.chartUnavailable}</p>;
  }

  return (
    <svg role="img" aria-label={chartAriaLabel(model, labels)}
      data-chart-id={manifest.id} data-reference-source-hash={manifest.sourceHash}
      viewBox={`${renderModel.viewBox.x} ${renderModel.viewBox.y} ${renderModel.viewBox.width} ${renderModel.viewBox.height}`}
      preserveAspectRatio={renderModel.preserveAspectRatio} width={REFERENCE_CHART_SIZE} height={REFERENCE_CHART_SIZE}>
      {renderModel.frameSegments.map((segment, index) => {
        const from = segment.from, to = segment.to;
        return <line key={`frame-${index}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
           stroke={renderModel.theme.rule} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      })}
      {renderModel.houses.map((house, index) => (
          <polygon key={manifest.houses[index].id} points={house} fill={renderModel.theme.paper} stroke={renderModel.theme.rule}
          strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      ))}
      {renderModel.signAnchors.map((anchor) => (
        <text key={anchor.id} data-sign-anchor={anchor.id} x={anchor.x} y={anchor.y}
           textAnchor="middle" fontFamily={renderModel.theme.fontBody} fontSize="18" fill={renderModel.theme.ink}>
          {String(signOfHouse(anchor.house, renderModel.data.lagna?.sign ?? 0) + 1)}
        </text>
      ))}
      {renderModel.lagnaAnchor && renderModel.data.lagna ? (
        <text data-lagna-marker x={renderModel.lagnaAnchor.x} y={renderModel.lagnaAnchor.y}
           textAnchor="middle" fontFamily={renderModel.theme.fontBody} fontSize="16" fontWeight={renderModel.theme.fontDisplayWeight} fill={renderModel.theme.accent}>
          {labels.ascAbbr}
        </text>
      ) : null}
      {renderModel.placements.flatMap((placement) => {
         return placement.labels.map((label) => (
           <text key={`${chartId}-${label.graha}`} data-planet-label={label.graha}
             x={label.x} y={label.y}
             textAnchor="middle"
              fontFamily={renderModel.theme.fontBody} fontSize={placement.fontPx} fill={renderModel.theme.ink}>
           {label.text}{label.degree === undefined ? '' : <tspan data-degree-annotation>{label.degree}</tspan>}
           </text>
         ));
      })}
    </svg>
  );
}
