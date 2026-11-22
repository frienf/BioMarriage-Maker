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
import { PAGE } from '../base-parts.tsx';
import { DevotionalChrome } from '../devotional-chrome.tsx';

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

function DashaTimeline({ periods, labels, theme }: { periods: DashaPeriod[]; labels: ReturnType<typeof kundliLabels>; theme: PageTheme }) {
  return (
    <ol style={{ margin: 0, padding: 0, listStyle: 'none', borderTop: `1px solid ${theme.rule}` }}>
      {periods.map((period) => (
        <li key={`${period.graha}-${period.start}`} style={{ padding: '12px 8px', borderBottom: `1px solid ${theme.rule}`, fontSize: 14 }}>
          <strong>{labels.graha[period.graha].name}</strong>
          {' '}· {period.start} – {period.end} · {period.durationLabel}
          {period.current ? <span> · Current</span> : null}
          {period.subPeriod ? <div style={{ marginTop: 4, fontSize: 12 }}>Sub-period: {labels.graha[period.subPeriod.graha].name} ({period.subPeriod.start} – {period.subPeriod.end})</div> : null}
        </li>
      ))}
    </ol>
  );
}

export function KundliPage({ data, theme, lang, instanceId, chartKind, frameSrc, chartFixture, dashaFixture, fixtureLabel }: KundliPageProps) {
  if (!data.kundli) throw new Error('KundliPage requires data.kundli');
  const kundli = data.kundli;
  const labels = kundliLabels(lang);
  const birth = kundli.birth;
  const place = birth?.place.name || data.pob || '—';
  const time = birth?.time ?? (data.tob || null);
  const model = buildChartViewModel(kundli, chartKind, chartFixture);
  const chartKundli: Kundli | null = model.grahas
    ? { ...kundli, chart: { lagna: model.referenceLagna, grahas: model.grahas } }
    : null;
  const dasha = dashaFixture ?? kundli.report?.dasha;
  const hasRetrograde = chartKundli ? Object.values(chartKundli.chart.grahas).some((position) => position.retro) : false;
  const content = (
    <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', height: theme.frame.kind === 'devotional' ? 'auto' : '100%' }}>
      <header style={{ textAlign: 'center', flex: 'none' }}>
        <h1 style={{ margin: 4, fontFamily: theme.head, fontSize: 30, fontWeight: theme.headWeight }}>{chartTitles[chartKind]}</h1>
        <div data-person-name style={{ fontFamily: theme.head, fontSize: 22, fontWeight: theme.headWeight }}>{data.fullName}</div>
        <div data-birth-line style={{ marginTop: 4, fontSize: 14 }}>{labels.ui.birthLine(data.dob, time, place)}</div>
        {fixtureLabel ? <div style={{ marginTop: 4, fontSize: 11, color: theme.rule }}>{fixtureLabel}</div> : null}
      </header>
      <div style={{ height: 450, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        {chartKind === 'dasha'
          ? dasha
            ? <DashaTimeline periods={dasha} labels={labels} theme={theme} />
            : <p style={{ textAlign: 'center', fontSize: 15 }}>Dasha data is not available.</p>
          : chartKundli && canDraw(chartKundli)
            ? chartKundli.style === 'north'
              ? <NorthChart kundli={chartKundli} labels={labels} theme={theme} locale={lang} />
              : <SouthChart kundli={chartKundli} labels={labels} theme={theme} locale={lang} />
            : <p style={{ textAlign: 'center', fontSize: 15 }}>{labels.ui.noLagnaNote}</p>}
      </div>
      {hasRetrograde && <p style={{ margin: '-8px 0 12px', textAlign: 'center', fontSize: 11 }}>{labels.ui.retroNote}</p>}
      {chartKundli ? <div style={{ flex: 'none' }}><PlanetTable kundli={chartKundli} labels={labels} theme={theme} locale={lang} /></div> : null}
      <footer style={{ marginTop: 'auto', textAlign: 'center', fontSize: 11 }}>
        {kundli.mode === 'computed' ? labels.ui.footerComputed : labels.ui.footerManual}
      </footer>
    </div>
  );

  return (
    <article lang={lang} id={`kundli-${instanceId}`} style={{ ...PAGE, background: theme.paper, color: theme.ink, fontFamily: theme.body, padding: theme.frame.kind === 'devotional' ? 0 : 28 }}>
      {frameSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={frameSrc} alt="" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
      ) : null}
      {theme.frame.kind === 'devotional'
        ? <DevotionalChrome motif={theme.frame.motif} instanceId={instanceId}>{content}</DevotionalChrome>
        : <>
            {theme.frame.kind === 'rule' && <div aria-hidden="true" style={{ position: 'absolute', inset: 28, border: `1px solid ${theme.rule}`, pointerEvents: 'none' }} />}
            {content}
          </>}
    </article>
  );
}
