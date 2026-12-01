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
const measuredTimeline = timeline.bounds?.measured ? timeline.bounds : { measured: true, x: 108 / 896, y: 451 / 1200, width: 680 / 896, height: 174 / 1200 };
const x = measuredTimeline.x * 896;
const y = 20;
const width = measuredTimeline.width * 896;
const height = 110;
const duration = (period: DashaPeriod) => Date.parse(period.end) - Date.parse(period.start);

export function DashaTimelineSVG({ periods, labels, theme, compact }: DashaTimelineProps) {
  const model = buildDashaTimelineModel(periods);
  if (model.status === 'unavailable') {
    return <p data-chart-unavailable data-dasha-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.unavailable}</p>;
  }
  const total = model.periods.reduce((sum, period) => sum + duration(period), 0);
  const current = model.currentPeriod;
  const summary = current
    ? `${labels.ui.dashaTitle}: ${labels.ui.currentPeriod} ${labels.graha[current.graha].name}${model.currentSubPeriod ? `; ${labels.ui.subPeriod} ${labels.graha[model.currentSubPeriod.graha].name}` : ''}`
    : labels.ui.dashaTitle;
  let cursor = x;
  return (
    <svg data-dasha-timeline role="group" aria-label={summary} viewBox="0 0 896 300"
      style={{ width: '100%', height: compact ? 220 : 300, color: theme.ink, fontFamily: theme.body }}>
      <title>{summary}</title>
      <desc>{labels.ui.dashaMethod}{model.currentSubPeriod ? `; ${labels.ui.subPeriod} ${labels.graha[model.currentSubPeriod.graha].name}` : ''}</desc>
      <defs><pattern id="dasha-current" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="8" fill={theme.accent} />
      </pattern></defs>
      <text x="448" y="12" textAnchor="middle" fill={theme.accent} fontSize="14">{labels.ui.dashaMethod}</text>
      <g data-chart-timeline>
        {model.periods.map((period, index) => {
          const blockWidth = width * duration(period) / total;
          const isCurrent = period === current;
          const block = <g key={`${period.graha}-${period.start}-${index}`} data-dasha-period={period.graha}
            aria-current={isCurrent ? 'true' : undefined}>
            <rect x={cursor} y={y} width={blockWidth} height={height} fill={isCurrent ? 'url(#dasha-current)' : 'none'} stroke={theme.rule}
              data-current-pattern={isCurrent ? true : undefined} />
            <text x={cursor + blockWidth / 2} y={y + 50} textAnchor="middle" fontWeight="700" fontSize="22" fill={theme.ink}>{labels.graha[period.graha].name}</text>
            {isCurrent ? <text data-current-period x={cursor + blockWidth / 2} y={y + 75} textAnchor="middle" fontSize="14">{labels.ui.currentPeriod}</text> : null}
            <text x={cursor + blockWidth / 2} y={y + 98} textAnchor="middle" fontSize="13">{period.durationLabel}</text>
            <line x1={cursor} x2={cursor} y1={y + height} y2={y + height + 10} stroke={theme.rule} />
            <text transform={`translate(${cursor + 4} ${y + height + 30}) rotate(-90)`} fontSize="12">{period.start}</text>
          </g>;
          cursor += blockWidth;
          return block;
        })}
        <line x1={cursor} x2={cursor} y1={y + height} y2={y + height + 10} stroke={theme.rule} />
        <text transform={`translate(${cursor + 4} ${y + height + 30}) rotate(-90)`} fontSize="12">{model.periods.at(-1)!.end}</text>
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
    <table data-dasha-period-table aria-label={tableLabel} style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
      <caption data-dasha-table-caption style={{ textAlign: 'left' }}>{tableLabel}</caption>
      <thead><tr>{[['grahaCol', 'period'], ['datesCol', 'start'], ['datesCol', 'end'], ['durationCol', 'duration']].map(([label, id], index) =>
        <th key={id} scope="col" style={{ width: `${(layout.tableColumns?.[index]?.widthRatio ?? 0.25) * 100}%`, textAlign: 'left', borderBottom: `1px solid ${theme.rule}` }}>{labels.ui[label as keyof typeof labels.ui]}</th>)}</tr></thead>
      <tbody>{model.periods.map((period, index) => <tr key={`${period.graha}-${period.start}-${index}-row`}>
        <td>{labels.graha[period.graha].name}</td><td>{period.start}</td><td>{period.end}</td><td>{period.durationLabel}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
