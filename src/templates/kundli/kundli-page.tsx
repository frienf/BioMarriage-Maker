import type { Biodata, DocLocale } from '../../lib/biodata.ts';
import type { DashaPeriod, Kundli } from '../../lib/kundli/types.ts';
import { buildChartViewModel } from '../../lib/kundli/charts/view-model.ts';
import type { ChartFixture, ChartKind } from '../../lib/kundli/charts/types.ts';
import { kundliLabels } from '../../lib/kundli/labels.ts';
import { canDraw } from './geometry.ts';
import { NorthChart } from './north-chart.tsx';
import { PlanetTable } from './planet-table.tsx';
import type { PageTheme } from './page-theme.ts';
import { SouthChart } from './south-chart.tsx';
import { ChartPage } from './chart-page.tsx';
import { chartPageLayout } from './chart-layout.ts';

type KundliPageProps = {
  data: Biodata;
  theme: PageTheme;
  lang: DocLocale;
  instanceId: string;
  chartKind: ChartKind;
  frameSrc?: string;
  chartFixture?: ChartFixture;
  dashaFixture?: DashaPeriod[];
  fixtureLabel?: string;
};

const chartTitles: Record<ChartKind, string> = {
  d1: 'Kundali',
  chandra: 'Chandra Kundali',
  surya: 'Surya Kundali',
  d2: 'D2 Hora',
  d3: 'D3 Drekkana',
  d4: 'D4 Chaturthamsha',
  d7: 'D7 Saptamsha',
  d9: 'D9 Navamsha',
  d10: 'D10 Dashamsha',
  dasha: 'Vimshottari Dasha'
};

function DashaTimeline({ periods, labels, theme, compact }: { periods: DashaPeriod[]; labels: ReturnType<typeof kundliLabels>; theme: PageTheme; compact: boolean }) {
  return (
    <ol data-chart-timeline style={{ margin: 0, padding: 0, listStyle: 'none', borderTop: `1px solid ${theme.rule}` }}>
      {periods.map((period) => (
        <li key={`${period.graha}-${period.start}`} style={{ padding: compact ? '5px 6px' : '12px 8px', borderBottom: `1px solid ${theme.rule}`, fontSize: compact ? 11 : 14 }}>
          <strong>{labels.graha[period.graha].name}</strong>
          {' '}· {period.start} – {period.end} · {period.durationLabel}
          {period.current ? <span> · Current</span> : null}
          {period.subPeriod ? <div style={{ marginTop: 2, fontSize: compact ? 10 : 12 }}>Sub-period: {labels.graha[period.subPeriod.graha].name} ({period.subPeriod.start} – {period.subPeriod.end})</div> : null}
        </li>
      ))}
    </ol>
  );
}

function unavailableText(lang: DocLocale): string {
  return lang === 'en'
    ? 'This chart is not calculated yet.'
    : lang === 'hi'
      ? 'यह कुंडली अभी गणना नहीं की गई है।'
      : 'ही कुंडली अजून मोजली गेलेली नाही.';
}

export function KundliPage({ data, theme, lang, instanceId, chartKind, frameSrc, chartFixture, dashaFixture, fixtureLabel }: KundliPageProps) {
  if (!data.kundli) throw new Error('KundliPage requires data.kundli');
  const kundli = data.kundli;
  const labels = kundliLabels(lang);
  const birth = kundli.birth;
  const place = birth?.place.name || data.pob || '—';
  const time = birth?.time ?? (data.tob || null);
  const model = buildChartViewModel(kundli, chartKind, chartFixture);
  const layout = chartPageLayout(theme.frame);
  const chartKundli: Kundli | null = model.grahas
    ? { ...kundli, chart: { lagna: model.referenceLagna, grahas: model.grahas } }
    : null;
  const dasha = dashaFixture ?? kundli.report?.dasha;
  const hasRetrograde = chartKundli ? Object.values(chartKundli.chart.grahas).some((position) => position.retro) : false;
  const chartBody = chartKind === 'dasha'
      ? dasha
        ? <DashaTimeline periods={dasha} labels={labels} theme={theme} compact={layout.compact} />
      : <p data-chart-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{unavailableText(lang)}</p>
    : model.status === 'unavailable'
      ? <p data-chart-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{unavailableText(lang)}</p>
      : chartKundli && canDraw(chartKundli)
        ? chartKundli.style === 'north'
          ? <NorthChart kundli={chartKundli} labels={labels} theme={theme} locale={lang} />
          : <SouthChart kundli={chartKundli} labels={labels} theme={theme} locale={lang} />
        : <p style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.noLagnaNote}</p>;

  return (
    <ChartPage
      theme={theme}
      lang={lang}
      instanceId={instanceId}
      frameSrc={frameSrc}
      title={chartTitles[chartKind]}
      subtitle={<div data-person-name>{data.fullName}</div>}
      reference={<>
        <div data-birth-line style={{ marginTop: 4, fontSize: 14 }}>{labels.ui.birthLine(data.dob, time, place)}</div>
        {fixtureLabel ? <div style={{ marginTop: 4, fontSize: 11, color: theme.rule }}>{fixtureLabel}</div> : null}
      </>}
      chartBody={chartBody}
      detail={<>
        {hasRetrograde && <p style={{ margin: '-8px 0 12px', textAlign: 'center', fontSize: 11 }}>{labels.ui.retroNote}</p>}
        {chartKundli ? <PlanetTable kundli={chartKundli} labels={labels} theme={theme} locale={lang} /> : null}
      </>}
      method={kundli.mode === 'computed' ? labels.ui.footerComputed : labels.ui.footerManual}
      disclaimer={lang === 'en' ? 'For reference only.' : lang === 'hi' ? 'केवल संदर्भ के लिए।' : 'फक्त संदर्भासाठी.'}
      bodyHeight={chartKind === 'dasha' ? layout.dashaHeight : layout.chartSize}
      compact={layout.compact}
      scaleBody={chartKind !== 'dasha'}
    />
  );
}
