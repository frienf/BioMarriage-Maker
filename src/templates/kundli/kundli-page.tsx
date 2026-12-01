import type { Biodata, DocLocale } from '../../lib/biodata.ts';
import { buildChartViewModel } from '../../lib/kundli/charts/view-model.ts';
import { DIVISIONAL_CHART_KINDS } from '../../lib/kundli/charts/types.ts';
import type { ChartKind, DivisionalChartKind } from '../../lib/kundli/charts/types.ts';
import type { KundliFixtureProps } from '../../lib/kundli/render-props.ts';
import { hasFixtureData } from '../../lib/kundli/render-props.ts';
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
} & KundliFixtureProps;

export function KundliPage({ data, theme, lang, instanceId, chartKind, frameSrc, chartFixture, dashaFixture, fixture }: KundliPageProps) {
  if (!data.kundli) throw new Error('KundliPage requires data.kundli');
  const kundli = data.kundli;
  const labels = kundliLabels(lang);
  const birth = kundli.birth;
  const place = birth?.place.name || data.pob || '—';
  const time = birth?.time ?? (data.tob || null);
  const model = buildChartViewModel(kundli, chartKind, chartFixture);
  const layout = chartPageLayout(theme.frame);
  const dasha = dashaFixture ?? kundli.report?.dasha;
  const fixtureMarker = hasFixtureData({ chartFixture, dashaFixture, fixture });
  const hasRetrograde = model.grahas ? Object.values(model.grahas).some((position) => position.retro) : false;
  const divisional = DIVISIONAL_CHART_KINDS.includes(chartKind as DivisionalChartKind);
  const chartBody = chartKind === 'dasha'
    ? dasha
      ? <DashaTimeline periods={dasha} labels={labels} theme={theme} compact={layout.compact} />
      : <DashaTimeline labels={labels} theme={theme} compact={layout.compact} />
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
      chartId={chartKind}
      frameSrc={frameSrc}
      title={<span style={{ color: theme.accent }}>{labels.ui.chartTitles[chartKind]}</span>}
      subtitle={<div data-person-name>{data.fullName}</div>}
      reference={<>
        <div data-birth-line style={{ marginTop: 4, fontSize: 14 }}>{labels.ui.birthLine(data.dob, time, place)}</div>
        {divisional ? <span data-divisional-pill style={{ display: 'inline-block', marginTop: 4, padding: '2px 8px', border: `1px solid ${theme.rule}`, fontSize: 11 }}>{labels.ui.divisionalPill}</span> : null}
        {fixtureMarker ? <div data-fixture-marker style={{ marginTop: 4, fontSize: 11, color: theme.rule }}>{labels.ui.fixture}</div> : null}
      </>}
      chartBody={chartBody}
      detail={chartKind === 'dasha' ? undefined : <>
        {hasRetrograde && <p style={{ margin: '-8px 0 12px', textAlign: 'center', fontSize: 11 }}>{labels.ui.retroNote}</p>}
        {model.grahas ? <PlanetTable model={model} labels={labels} theme={theme} locale={lang} /> : null}
      </>}
      method={kundli.mode === 'computed' ? labels.ui.footerComputed : labels.ui.footerManual}
      disclaimer={lang === 'en' ? 'For reference only.' : lang === 'hi' ? 'केवल संदर्भ के लिए।' : 'फक्त संदर्भासाठी.'}
      bodyHeight={chartKind === 'dasha' ? Math.max(layout.dashaHeight, layout.compact ? 410 : 600) : layout.chartSize}
      detailHeight={chartKind === 'dasha' ? 0 : undefined}
      compact={layout.compact}
      scaleBody={chartKind !== 'dasha'}
    />
  );
}
