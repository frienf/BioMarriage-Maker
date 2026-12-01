import { buildDashaTimelineModel } from '../../lib/kundli/dasha.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { DashaPeriod } from '../../lib/kundli/types.ts';
import type { PageTheme } from './page-theme.ts';
import { getKundliLayoutManifest } from './layout-manifest.ts';
import { buildDashaRenderModel } from './dasha-render-model.ts';

type DashaTimelineProps = {
  periods?: readonly DashaPeriod[];
  labels: KundliLabels;
  theme: PageTheme;
  compact: boolean;
};

const layout = getKundliLayoutManifest('vimshottari-dasha');
const viewBox = layout.viewBox;

export function DashaTimelineSVG({ periods, labels, theme, compact }: DashaTimelineProps) {
  const source = buildDashaTimelineModel(periods);
  const model = buildDashaRenderModel(source, layout, labels);
  if (model.status === 'unavailable') {
    return <p data-chart-unavailable data-dasha-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.unavailable}</p>;
  }
  const current = model.currentPeriod;
  const summary = current
    ? `${labels.ui.dashaTitle}: ${labels.ui.currentPeriod} ${labels.graha[current.graha].name}${model.currentSubPeriod ? `; ${labels.ui.subPeriod} ${labels.graha[model.currentSubPeriod.graha].name}` : ''}`
    : labels.ui.dashaTitle;
  return (
    <svg data-dasha-timeline role="group" aria-label={summary} viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
      style={{ width: '100%', height: compact ? 500 : 700, color: theme.ink, fontFamily: theme.body, lineHeight: model.lineHeight }}>
      <title>{summary}</title>
      <desc>{labels.ui.dashaMethod}{model.currentSubPeriod ? `; ${labels.ui.subPeriod} ${labels.graha[model.currentSubPeriod.graha].name}` : ''}</desc>
      <defs><pattern id="dasha-current" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="8" fill={theme.accent} />
      </pattern></defs>
      <text x={model.timeline.x + model.timeline.width / 2} y={model.timeline.y + 22} textAnchor="middle" fill={theme.accent}
        fontSize={14 * (layout.typography?.titleToBody ?? 1)} style={{ lineHeight: model.lineHeight }}>{labels.ui.dashaMethod}</text>
      <g data-chart-timeline>
        {model.blocks.map((block, index) => <g key={`${block.period.graha}-${block.period.start}-${index}`}
          data-dasha-period={block.period.graha} aria-current={block.current ? 'true' : undefined}>
          <rect x={block.x} y={block.y} width={block.width} height={block.height} fill={block.current ? 'url(#dasha-current)' : 'none'}
            stroke={theme.rule} data-current-pattern={block.current ? true : undefined} />
          <title>{labels.graha[block.period.graha].name}</title>
          <text x={block.labelX} y={block.labelY} textAnchor="middle" fontWeight="700"
            fontSize={14 * (layout.typography?.labelToBody ?? 1)} fill={theme.ink}
            style={{ lineHeight: model.lineHeight }} aria-label={labels.graha[block.period.graha].name}>{labels.graha[block.period.graha].abbr}</text>
          {block.current ? <text data-current-period x={block.labelX} y={block.labelY + 22}
            textAnchor="middle" fontSize="14" style={{ lineHeight: model.lineHeight }}>{labels.ui.currentPeriod}</text> : null}
          <text x={block.labelX} y={block.y + block.height - 12} textAnchor="middle" fontSize="14"
            style={{ lineHeight: model.lineHeight }}>{block.period.durationLabel}</text>
        </g>)}
        {model.ticks.map((tick) => <g key={tick.position} data-dasha-tick data-tick-position={tick.position} aria-label={tick.date}>
          <title>{tick.date}</title>
          <line x1={tick.x} x2={tick.x} y1={model.timeline.y + model.timeline.height - 18} y2={model.timeline.y + model.timeline.height} stroke={theme.rule} />
          <text x={tick.x} y={model.timeline.y + model.timeline.height - 24} textAnchor="middle" fontSize="12"
            style={{ lineHeight: model.lineHeight }}>{tick.date}</text>
        </g>)}
      </g>
    </svg>
  );
}

export function DashaTimeline(props: DashaTimelineProps) {
  const source = buildDashaTimelineModel(props.periods);
  const model = buildDashaRenderModel(source, layout, props.labels);
  if (model.status === 'unavailable') {
    return <p data-chart-unavailable data-dasha-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{props.labels.ui.unavailable}</p>;
  }
  const { labels, theme, compact } = props;
  return <div className={`kundli-dasha-timeline${compact ? ' is-compact' : ''}`} style={{ color: theme.ink, fontFamily: theme.body }}>
    <DashaTimelineSVG {...props} />
    <table data-dasha-period-table aria-label={labels.ui.dashaTitle}
      style={{ width: `${model.table.width / viewBox.width * 100}%`, maxWidth: `${model.table.width / viewBox.width * 100}%`, height: model.table.height, marginLeft: `${model.table.x / viewBox.width * 100}%`, marginTop: model.table.gap, borderCollapse: 'collapse', tableLayout: 'fixed', lineHeight: model.lineHeight, boxSizing: 'border-box' }}>
      <caption data-dasha-table-caption style={{ textAlign: 'left', lineHeight: model.lineHeight }}>{labels.ui.dashaTitle}</caption>
      <thead><tr>{model.headers.map((header) =>
        <th key={header.id} data-column={header.id} aria-label={header.label} scope="col"
          style={{ width: `${header.widthRatio * 100}%`, textAlign: 'left', borderBottom: `1px solid ${theme.rule}`, lineHeight: model.lineHeight }}>{header.label}</th>)}</tr></thead>
      <tbody>{model.periods.map((period, index) => <tr key={`${period.graha}-${period.start}-${index}-row`}>
        <td data-column="period" style={{ lineHeight: model.lineHeight }}>{labels.graha[period.graha].name}</td>
        <td data-column="start" style={{ lineHeight: model.lineHeight }}>{period.start}</td>
        <td data-column="end" style={{ lineHeight: model.lineHeight }}>{period.end}</td>
        <td data-column="duration" style={{ lineHeight: model.lineHeight }}>{period.durationLabel}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
