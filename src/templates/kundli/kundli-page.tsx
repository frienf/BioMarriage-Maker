import type { Biodata, DocLocale } from '../../lib/biodata.ts';
import type { DashaPeriod } from '../../lib/kundli/types.ts';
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
import { DashaTimeline } from './dasha-timeline.tsx';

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

const chartTitles: Record<Exclude<ChartKind, 'dasha'>, string> = {
  d1: 'Kundali',
  chandra: 'Chandra Kundali',
  surya: 'Surya Kundali',
  d2: 'D2 Hora',
  d3: 'D3 Drekkana',
  d4: 'D4 Chaturthamsha',
  d7: 'D7 Saptamsha',
  d9: 'D9 Navamsha',
  d10: 'D10 Dashamsha'
};

export function KundliPage({ data, theme, lang, instanceId, chartKind, frameSrc, chartFixture, dashaFixture, fixtureLabel }: KundliPageProps) {
  if (!data.kundli) throw new Error('KundliPage requires data.kundli');
  const kundli = data.kundli;
  const labels = kundliLabels(lang);
  const birth = kundli.birth;
  const place = birth?.place.name || data.pob || '—';
  const time = birth?.time ?? (data.tob || null);
  const model = buildChartViewModel(kundli, chartKind, chartFixture);
  const layout = chartPageLayout(theme.frame);
  const dasha = dashaFixture ?? kundli.report?.dasha;
  const hasRetrograde = model.grahas ? Object.values(model.grahas).some((position) => position.retro) : false;
  const chartBody = chartKind === 'dasha'
    ? dasha
      ? <DashaTimeline periods={dasha} labels={labels} theme={theme} locale={lang} compact={layout.compact} fixture={Boolean(dashaFixture)} />
      : <DashaTimeline labels={labels} theme={theme} locale={lang} compact={layout.compact} />
    : model.status === 'unavailable'
      ? <p data-chart-unavailable style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.chartUnavailable}</p>
      : canDraw(model, kundli.style)
        ? kundli.style === 'north'
          ? <NorthChart model={model} labels={labels} theme={theme} locale={lang} />
          : <SouthChart model={model} labels={labels} theme={theme} locale={lang} />
        : <p style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.noLagnaNote}</p>;

  return (
    <ChartPage
      theme={theme}
      lang={lang}
      instanceId={instanceId}
      frameSrc={frameSrc}
      title={<span style={{ color: theme.accent }}>{chartKind === 'dasha' ? labels.ui.dashaTitle : chartTitles[chartKind]}</span>}
      subtitle={<div data-person-name>{data.fullName}</div>}
      reference={<>
        <div data-birth-line style={{ marginTop: 4, fontSize: 14 }}>{labels.ui.birthLine(data.dob, time, place)}</div>
        {fixtureLabel ? <div style={{ marginTop: 4, fontSize: 11, color: theme.rule }}>{labels.ui.fixture}</div> : null}
      </>}
      chartBody={chartBody}
      detail={<>
        {hasRetrograde && <p style={{ margin: '-8px 0 12px', textAlign: 'center', fontSize: 11 }}>{labels.ui.retroNote}</p>}
        {model.grahas ? <PlanetTable model={model} labels={labels} theme={theme} locale={lang} /> : null}
      </>}
      method={kundli.mode === 'computed' ? labels.ui.footerComputed : labels.ui.footerManual}
      disclaimer={lang === 'en' ? 'For reference only.' : lang === 'hi' ? 'केवल संदर्भ के लिए।' : 'फक्त संदर्भासाठी.'}
      bodyHeight={chartKind === 'dasha' ? layout.dashaHeight : layout.chartSize}
      compact={layout.compact}
      scaleBody={chartKind !== 'dasha'}
    />
  );
}
