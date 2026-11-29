import type { CSSProperties } from 'react';
import { buildDashaTimelineModel } from '../../lib/kundli/dasha.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { DashaPeriod } from '../../lib/kundli/types.ts';
import type { PageTheme } from './page-theme.ts';

type DashaTimelineProps = {
  periods?: readonly DashaPeriod[];
  labels: KundliLabels;
  theme: PageTheme;
  compact: boolean;
};

const timelineStyle = (count: number): CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
  gap: 6,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  borderTop: '1px solid var(--dasha-rule)'
});

export function DashaTimeline({ periods, labels, theme, compact }: DashaTimelineProps) {
  const model = buildDashaTimelineModel(periods);
  if (model.status === 'unavailable') {
    return <p data-chart-unavailable data-dasha-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.unavailable}</p>;
  }

  const current = model.currentPeriod;
  const tableLabel = labels.ui.dashaTitle;
  const summary = current
    ? `${tableLabel}: ${labels.ui.currentPeriod} ${labels.graha[current.graha].name}${model.currentSubPeriod ? `; ${labels.ui.subPeriod} ${labels.graha[model.currentSubPeriod.graha].name}` : ''}`
    : tableLabel;
  return (
    <div
      data-dasha-timeline
      role="group"
      aria-label={summary}
      className={`kundli-dasha-timeline${compact ? ' is-compact' : ''}`}
      style={{ color: theme.ink, fontFamily: theme.body, fontSize: compact ? 11 : 13, height: '100%', overflow: 'hidden', '--dasha-rule': theme.rule } as CSSProperties}
    >
      <style>{'.kundli-dasha-timeline [data-chart-timeline]{min-width:0}.kundli-dasha-timeline [data-chart-timeline]>li>div:last-child{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:1;overflow:hidden;text-overflow:ellipsis}.kundli-dasha-timeline [data-current-pattern]{display:inline-block;width:14px;height:14px;margin-right:4px;vertical-align:-2px;border:1px solid currentColor}@media(max-width:640px){.kundli-dasha-timeline [data-chart-timeline]{grid-template-columns:1fr!important}.kundli-dasha-timeline [data-chart-timeline]>li{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px}.kundli-dasha-timeline.is-compact [data-chart-timeline]>li{padding:2px!important;font-size:10px;line-height:1.05}.kundli-dasha-timeline.is-compact [data-current-pattern]{width:10px;height:10px}.kundli-dasha-timeline.is-compact [data-current-period]{font-size:9px}.kundli-dasha-timeline.is-compact [data-current-sub-period]{font-size:9px;line-height:1;margin-top:2px}.kundli-dasha-timeline.is-compact table{font-size:10px}.kundli-dasha-timeline.is-compact table th,.kundli-dasha-timeline.is-compact table td{padding:1px 2px!important}}'}</style>
      <div data-dasha-method style={{ marginBottom: compact ? 5 : 8, textAlign: 'center', color: theme.accent, fontWeight: 600 }}>{labels.ui.dashaMethod}</div>
      <ol data-chart-timeline style={timelineStyle(model.periods.length)}>
        {model.periods.map((period, index) => {
          const isCurrent = period === current;
          return (
            <li key={`${period.graha}-${period.start}-${index}`} data-dasha-period={period.graha} aria-current={isCurrent ? 'true' : undefined} style={{ minWidth: 0, padding: compact ? '5px 4px' : '8px 6px', borderBottom: `1px solid ${theme.rule}`, textAlign: 'center' }}>
              {isCurrent ? <span data-current-pattern aria-hidden="true" style={{ backgroundImage: `repeating-linear-gradient(135deg, transparent 0 3px, ${theme.accent} 3px 4px)` }} /> : null}
              <strong>{labels.graha[period.graha].name}</strong>
              {isCurrent ? <div data-current-period>{labels.ui.currentPeriod}</div> : null}
              <div>{period.start} – {period.end}</div>
              <div>{period.durationLabel}</div>
              {isCurrent && model.currentSubPeriod ? (
                <p data-current-sub-period style={{ gridColumn: '1 / -1', margin: '3px 0 0', textAlign: 'left' }}>
                  <strong>{labels.ui.subPeriod}:</strong>{' '}
                  {labels.graha[model.currentSubPeriod.graha].name} · {model.currentSubPeriod.start} – {model.currentSubPeriod.end} · {model.currentSubPeriod.durationLabel}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <table data-dasha-period-table aria-label={tableLabel} style={{ width: '100%', marginTop: compact ? 7 : 10, borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <caption data-dasha-table-caption style={{ textAlign: 'left', paddingBottom: 3 }}>{tableLabel}</caption>
        <thead><tr>
          <th scope="col" style={{ textAlign: 'left', borderBottom: `1px solid ${theme.rule}` }}>{labels.ui.grahaCol}</th>
          <th scope="col" style={{ textAlign: 'left', borderBottom: `1px solid ${theme.rule}` }}>{labels.ui.datesCol}</th>
          <th scope="col" style={{ textAlign: 'left', borderBottom: `1px solid ${theme.rule}` }}>{labels.ui.durationCol}</th>
        </tr></thead>
        <tbody>{model.periods.map((period, index) => <tr key={`${period.graha}-${period.start}-${index}-row`}>
          <td style={{ padding: '3px 4px' }}>{labels.graha[period.graha].name}</td>
          <td style={{ padding: '3px 4px' }}>{period.start} – {period.end}</td>
          <td style={{ padding: '3px 4px' }}>{period.durationLabel}</td>
        </tr>)}</tbody>
      </table>
    </div>
  );
}
