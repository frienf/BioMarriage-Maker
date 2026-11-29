import { notFound } from 'next/navigation';
import type { DocLocale } from '@/lib/biodata';
import { CHART_FIXTURES, DASHA_FIXTURE } from '@/lib/kundli/charts/fixtures';
import { CHART_KINDS, type ChartKind, type DivisionalChartKind } from '@/lib/kundli/charts/types';
import { SAMPLE_DETAILED, SAMPLE_MANUAL, SAMPLE_STELLIUM } from '@/lib/kundli/samples';
import { pageThemeFor } from '@/templates/kundli/page-theme';
import { KundliPage } from '@/templates/kundli/kundli-page';
import { templateBySlug } from '@/templates/catalog';
import { sampleFor } from '@/templates/sample';
import { frameDataUri } from '@/templates/chitra-art';
import { PrintReady } from '../../[token]/print-ready';

export const dynamic = 'force-dynamic';

export default async function SampleKundliPage({
  params,
  searchParams
}: {
  params: Promise<{ variant: string }>;
  searchParams: Promise<{ lang?: string; theme?: string; chart?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { variant } = await params;
  const { lang, theme: themeSlug, chart } = await searchParams;
  const def = templateBySlug(themeSlug ?? 'kumkum');
  if (!def) notFound();
  const locale: DocLocale = def.docLocales.includes(lang as DocLocale) ? lang as DocLocale : def.docLocales[0];
  const kundli = variant === 'north'
    ? SAMPLE_MANUAL
    : variant === 'south'
      ? { ...SAMPLE_MANUAL, style: 'south' as const }
      : variant === 'detailed'
        ? SAMPLE_DETAILED
        : variant === 'stellium'
          ? SAMPLE_STELLIUM
          : variant === 'dasha'
            ? SAMPLE_MANUAL
            : undefined;
  if (!kundli) notFound();
  const data = { ...sampleFor(def.slug, locale), fullName: 'Aarav Deshmukh', kundli };
  const frameSrc = def.layout === 'chitra' ? await frameDataUri(def.slug) : undefined;
  const chartKind: ChartKind = chart === 'd2' ? 'd2' : variant === 'dasha' ? 'dasha' : 'd1';
  const selectedChartKind: ChartKind = chart && CHART_KINDS.includes(chart as ChartKind)
    ? chart as ChartKind
    : chartKind;
  const fixtureProps = selectedChartKind === 'dasha'
    ? { dashaFixture: DASHA_FIXTURE.dasha, fixture: true as const }
    : CHART_FIXTURES[selectedChartKind as DivisionalChartKind]
      ? { chartFixture: CHART_FIXTURES[selectedChartKind as DivisionalChartKind].chart, fixture: true as const }
      : { fixture: false as const };

  return (
    <>
      <div className="print-sheet">
        <KundliPage
          data={data}
          theme={pageThemeFor(def)}
          lang={locale}
          chartKind={selectedChartKind}
          instanceId={`${def.slug}-${variant}`}
          frameSrc={frameSrc}
          {...fixtureProps}
        />
      </div>
      <PrintReady />
    </>
  );
}
