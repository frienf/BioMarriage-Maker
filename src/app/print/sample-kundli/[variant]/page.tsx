import { notFound } from 'next/navigation';
import type { DocLocale } from '@/lib/biodata';
import { DOC_LOCALES } from '@/lib/biodata';
import { SAMPLE_MANUAL, SAMPLE_STELLIUM } from '@/lib/kundli/samples';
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
  searchParams: Promise<{ lang?: string; theme?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { variant } = await params;
  const { lang, theme: themeSlug } = await searchParams;
  const locale: DocLocale = (DOC_LOCALES as readonly string[]).includes(lang ?? '') ? lang as DocLocale : 'en';
  const def = templateBySlug(themeSlug ?? 'kumkum');
  if (!def) notFound();
  const kundli = variant === 'north'
    ? SAMPLE_MANUAL
    : variant === 'south'
      ? { ...SAMPLE_MANUAL, style: 'south' as const }
      : variant === 'stellium'
        ? SAMPLE_STELLIUM
        : undefined;
  if (!kundli) notFound();
  const data = { ...sampleFor(def.slug, locale), fullName: 'Aarav Deshmukh', kundli };
  const frameSrc = def.layout === 'chitra' ? await frameDataUri(def.slug) : undefined;

  return (
    <>
      <div className="print-sheet">
        <KundliPage
          data={data}
          theme={pageThemeFor(def)}
          lang={locale}
          chartKind="d1"
          instanceId={`${def.slug}-${variant}`}
          frameSrc={frameSrc}
        />
      </div>
      <PrintReady />
    </>
  );
}
