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
       data-chart-id={renderModel.chartId} data-reference-source-hash={renderModel.sourceHash}
      viewBox={`${renderModel.viewBox.x} ${renderModel.viewBox.y} ${renderModel.viewBox.width} ${renderModel.viewBox.height}`}
       preserveAspectRatio={renderModel.preserveAspectRatio} width={REFERENCE_CHART_SIZE} height={REFERENCE_CHART_SIZE}>
      <text data-chart-title x={renderModel.viewBox.width / 2} y={renderModel.typography.titlePx}
        textAnchor="middle" fontFamily={renderModel.theme.fontDisplay}
        fontSize={renderModel.typography.titlePx} fontWeight={renderModel.theme.fontDisplayWeight}
        fill={renderModel.theme.ink}>
        {labels.ui.chartTitles[chartId]}
      </text>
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
           textAnchor="middle" fontFamily={renderModel.theme.fontBody} fontSize={renderModel.typography.labelPx}
           style={{ lineHeight: renderModel.typography.lineHeight }} fill={renderModel.theme.ink}>
          {String(signOfHouse(anchor.house, renderModel.data.lagna?.sign ?? 0) + 1)}
        </text>
      ))}
      {renderModel.lagnaAnchor && renderModel.data.lagna ? (
         <text data-lagna-marker x={renderModel.lagnaAnchor.x} y={renderModel.lagnaAnchor.y}
            textAnchor="middle" fontFamily={renderModel.theme.fontBody} fontSize={renderModel.typography.labelPx}
            style={{ lineHeight: renderModel.typography.lineHeight }}
            fontWeight={renderModel.theme.fontDisplayWeight} fill={renderModel.theme.accent}>
          {labels.ascAbbr}
        </text>
      ) : null}
      {renderModel.placements.flatMap((placement) => {
         return placement.labels.map((label) => (
           <text key={`${chartId}-${label.graha}`} data-planet-label={label.graha}
             x={label.x} y={label.y}
             textAnchor="middle"
              fontFamily={renderModel.theme.fontBody} fontSize={placement.fontPx}
              style={{ lineHeight: renderModel.typography.lineHeight }} fill={renderModel.theme.ink}>
           {label.text}{label.degree === undefined ? '' : <tspan data-degree-annotation dx="4">{label.degree}</tspan>}
           </text>
          ));
      })}
      {renderModel.table.bounds ? (
        <g data-chart-table
          style={{ fontSize: renderModel.typography.bodyPx, lineHeight: renderModel.typography.lineHeight }}
          transform={`translate(${renderModel.table.bounds.x} ${renderModel.table.bounds.y})`}>
          <rect width={renderModel.table.bounds.width} height={renderModel.table.bounds.height}
            fill="none" aria-hidden="true" />
          {(() => {
            const bounds = renderModel.table.bounds;
            return (
              <>
                <g transform="translate(0, 16)">
                  {renderModel.table.columns.map((column, index) => {
                    const colX = bounds.width * renderModel.table.columns
                      .slice(0, index).reduce((sum, item) => sum + (item.widthRatio ?? 0), 0);
                    const colWidth = bounds.width * (column.widthRatio ?? 0);
                    return (
                      <g key={column.id} data-table-column={column.id} transform={`translate(${colX} 0)`}>
                        <rect width={colWidth} height={14} fill="none" aria-hidden="true" />
                        <text x={colWidth / 2} y={10} textAnchor="middle" fontSize={renderModel.typography.bodyPx}
                          fontWeight={renderModel.theme.fontDisplayWeight} fill={renderModel.theme.ink}>
                          {column.id === 'graha' ? labels.ui.grahaCol : column.id === 'sign' ? labels.ui.signCol
                            : column.id === 'house' ? 'House' : column.id === 'degree' ? labels.ui.degreeCol
                            : labels.ui.nakshatraCol}
                        </text>
                      </g>
                    );
                  })}
                </g>
                {renderModel.data.planets.map((planet, rowIndex) => {
                  const rowY = 34 + rowIndex * 16;
                  return (
                    <g key={planet.graha} data-table-row={planet.graha} transform={`translate(0, ${rowY})`}>
                      {renderModel.table.columns.map((column, colIndex) => {
                        const colX = bounds.width * renderModel.table.columns
                          .slice(0, colIndex).reduce((sum, item) => sum + (item.widthRatio ?? 0), 0);
                        const colWidth = bounds.width * (column.widthRatio ?? 0);
                        let value = '';
                        if (column.id === 'graha') value = planet.name;
                        else if (column.id === 'sign') value = planet.signLabel;
                        else if (column.id === 'house') value = String(planet.house ?? '');
                        else if (column.id === 'degree') value = planet.degree === undefined ? '' : `${planet.degree}°`;
                        else if (column.id === 'nakshatra') value = planet.nakshatra === undefined ? '' : String(planet.nakshatra);
                        return (
                          <g key={column.id} data-table-cell transform={`translate(${colX} 0)`}>
                            <rect width={colWidth} height={14} fill="none" aria-hidden="true" />
                            <text x={4} y={10} fontSize={renderModel.typography.bodyPx} fill={renderModel.theme.ink}>
                              {value}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </>
            );
          })()}
        </g>
      ) : null}
    </svg>
  );
}
