import { buildDashaTimelineModel } from '../../lib/kundli/dasha.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { DashaPeriod } from '../../lib/kundli/types.ts';
import type { PageTheme } from './page-theme.ts';
import { getKundliLayoutManifest } from './layout-manifest.ts';

type DashaTimelineProps = {
  periods?: readonly DashaPeriod[];
  labels: KundliLabels;
  theme: PageTheme;
  compact: boolean;
};

const layout = getKundliLayoutManifest('vimshottari-dasha');
const timeline = layout.dashaTimeline!;
const viewBox = layout.viewBox;
const measuredTimeline = timeline.bounds?.measured ? timeline.bounds : { measured: true, x: 0, y: 0, width: 1, height: 1 };
const timelineX = measuredTimeline.x * viewBox.width;
const timelineY = measuredTimeline.y * viewBox.height;
const timelineWidth = measuredTimeline.width * viewBox.width;
const timelineHeight = measuredTimeline.height * viewBox.height;
const measuredTable = timeline.tableBounds?.measured ? timeline.tableBounds : measuredTimeline;
const textLineHeight = layout.typography?.lineHeight ?? 1.15;
const tableGap = Math.max(0, measuredTable.y - (measuredTimeline.y + measuredTimeline.height)) * viewBox.height;
const duration = (period: DashaPeriod) => Date.parse(period.end) - Date.parse(period.start);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function DashaTimelineSVG({ periods, labels, theme, compact }: DashaTimelineProps) {
  const model = buildDashaTimelineModel(periods);
  if (model.status === 'unavailable') {
    return <p data-chart-unavailable data-dasha-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.unavailable}</p>;
  }
  const durations = model.periods.map((period) => Math.max(0, duration(period)));
  const total = durations.reduce((sum, value) => sum + value, 0);
  const current = model.currentPeriod;
  const summary = current
    ? `${labels.ui.dashaTitle}: ${labels.ui.currentPeriod} ${labels.graha[current.graha].name}${model.currentSubPeriod ? `; ${labels.ui.subPeriod} ${labels.graha[model.currentSubPeriod.graha].name}` : ''}`
    : labels.ui.dashaTitle;
  let cursor = timelineX;
  return (
    <svg data-dasha-timeline role="group" aria-label={summary} viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
      style={{ width: '100%', height: compact ? 500 : 700, color: theme.ink, fontFamily: theme.body, lineHeight: textLineHeight }}>
      <title>{summary}</title>
      <desc>{labels.ui.dashaMethod}{model.currentSubPeriod ? `; ${labels.ui.subPeriod} ${labels.graha[model.currentSubPeriod.graha].name}` : ''}</desc>
      <defs><pattern id="dasha-current" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="8" fill={theme.accent} />
      </pattern></defs>
      <text x={timelineX + timelineWidth / 2} y={timelineY + 22} textAnchor="middle" fill={theme.accent}
        fontSize={14 * (layout.typography?.titleToBody ?? 1)} style={{ lineHeight: textLineHeight }}>{labels.ui.dashaMethod}</text>
      <g data-chart-timeline>
        {model.periods.map((period, index) => {
          const block = timeline.blocks[index];
          const measuredBlock = block?.bounds?.measured ? block.bounds : measuredTimeline;
          const blockY = measuredBlock.y * viewBox.height;
          const blockHeight = clamp(measuredBlock.height * viewBox.height, 0, timelineY + timelineHeight - blockY);
          const remaining = timelineX + timelineWidth - cursor;
          const proportionalWidth = total > 0 ? timelineWidth * durations[index] / total : timelineWidth / model.periods.length;
          const blockWidth = index === model.periods.length - 1
            ? Math.max(0, remaining)
            : clamp(proportionalWidth, 0, remaining);
          const labelAnchor = block?.labelAnchor?.measured ? block.labelAnchor : measuredBlock;
          const labelY = clamp(labelAnchor.y * viewBox.height + labelAnchor.height * viewBox.height / 2,
            blockY + 22, blockY + blockHeight - 12);
          const labelX = cursor + clamp(
            (labelAnchor.x + labelAnchor.width / 2) * viewBox.width - cursor,
            0, blockWidth
          );
          const isCurrent = period === current;
          const renderedBlock = <g key={`${period.graha}-${period.start}-${index}`} data-dasha-period={period.graha}
            aria-current={isCurrent ? 'true' : undefined}>
            <rect x={cursor} y={blockY} width={blockWidth} height={blockHeight} fill={isCurrent ? 'url(#dasha-current)' : 'none'} stroke={theme.rule}
              data-current-pattern={isCurrent ? true : undefined} />
            <title>{labels.graha[period.graha].name}</title>
            <text x={labelX} y={labelY} textAnchor="middle" fontWeight="700"
              fontSize={14 * (layout.typography?.labelToBody ?? 1)} fill={theme.ink}
              style={{ lineHeight: textLineHeight }}
              aria-label={labels.graha[period.graha].name}>{labels.graha[period.graha].abbr}</text>
            {isCurrent ? <text data-current-period x={labelX} y={labelY + 22}
              textAnchor="middle" fontSize="14" style={{ lineHeight: textLineHeight }}>{labels.ui.currentPeriod}</text> : null}
            <text x={labelX} y={blockY + blockHeight - 12} textAnchor="middle" fontSize="14"
              style={{ lineHeight: textLineHeight }}>{period.durationLabel}</text>
          </g>;
          cursor += blockWidth;
          return renderedBlock;
        })}
        {(timeline.tickPositions ?? []).map((position) => {
          const tick = clamp(position, 0, 1);
          const tickX = timelineX + tick * timelineWidth;
          const timestamp = Date.parse(model.periods[0].start) + total * tick;
          const date = new Date(timestamp).toISOString().slice(0, 10);
          return <g key={position} data-dasha-tick data-tick-position={position} aria-label={date}>
            <title>{date}</title>
            <line x1={tickX} x2={tickX} y1={timelineY + timelineHeight - 18} y2={timelineY + timelineHeight}
              stroke={theme.rule} />
            <text x={tickX} y={timelineY + timelineHeight - 24} textAnchor="middle" fontSize="12"
              style={{ lineHeight: textLineHeight }}>{date}</text>
          </g>;
        })}
      </g>
    </svg>
  );
}

export function DashaTimeline(props: DashaTimelineProps) {
  const model = buildDashaTimelineModel(props.periods);
  if (model.status === 'unavailable') {
    return <p data-chart-unavailable data-dasha-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{props.labels.ui.unavailable}</p>;
  }
  const { labels, theme, compact } = props;
  const tableLabel = labels.ui.dashaTitle;
  return <div className={`kundli-dasha-timeline${compact ? ' is-compact' : ''}`} style={{ color: theme.ink, fontFamily: theme.body }}>
    <DashaTimelineSVG {...props} />
    <table data-dasha-period-table aria-label={tableLabel} style={{ width: `${measuredTable.width * 100}%`, maxWidth: `${measuredTable.width * 100}%`, height: measuredTable.height * viewBox.height, marginLeft: `${measuredTable.x * 100}%`, marginTop: tableGap, borderCollapse: 'collapse', tableLayout: 'fixed', lineHeight: textLineHeight, boxSizing: 'border-box' }}>
      <caption data-dasha-table-caption style={{ textAlign: 'left', lineHeight: textLineHeight }}>{tableLabel}</caption>
      <thead><tr>{['Period', 'Start', 'End', labels.ui.durationCol].map((label, index) =>
        <th key={layout.tableColumns?.[index]?.id ?? label} scope="col" style={{ width: `${(layout.tableColumns?.[index]?.widthRatio ?? 0.25) * 100}%`, textAlign: 'left', borderBottom: `1px solid ${theme.rule}`, lineHeight: textLineHeight }}>{label}</th>)}</tr></thead>
      <tbody>{model.periods.map((period, index) => <tr key={`${period.graha}-${period.start}-${index}-row`}>
        <td style={{ lineHeight: textLineHeight }}>{labels.graha[period.graha].name}</td><td style={{ lineHeight: textLineHeight }}>{period.start}</td><td style={{ lineHeight: textLineHeight }}>{period.end}</td><td style={{ lineHeight: textLineHeight }}>{period.durationLabel}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
