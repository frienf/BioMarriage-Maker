import { notFound } from 'next/navigation';
import type { DocLocale } from '@/lib/biodata';
import { DOC_LOCALES } from '@/lib/biodata';
import { SAMPLE_MANUAL, SAMPLE_STELLIUM } from '@/lib/kundli/samples';
import { CHART_FIXTURES, DASHA_FIXTURE } from '@/lib/kundli/charts/fixtures';
import type { ChartKind } from '@/lib/kundli/charts/types';
import { templateBySlug } from '@/templates/catalog';
import { TemplateSheet } from '@/templates/render';
import { documentPlan } from '@/templates/document';
import { sampleFor } from '@/templates/sample';
import { withGalleryPhoto } from '@/templates/gallery-sample';
import { frameDataUri } from '@/templates/chitra-art';
import { PrintReady } from '../../[token]/print-ready';

export const dynamic = 'force-dynamic';

/** `?photo=1`: a landscape test picture, so proofs show how a photo sits in
 *  each template's opening (it has to be cover-cropped into a portrait slot). */
const TEST_PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="300" cy="200" r="90" fill="#F4E9D8"/></svg>'
)}`;

function proofProps(chartKind: ChartKind) {
  switch (chartKind) {
    case 'd2': return { chartFixture: CHART_FIXTURES.d2.chart, fixtureLabel: 'Development fixture' };
    case 'd3': return { chartFixture: CHART_FIXTURES.d3.chart, fixtureLabel: 'Development fixture' };
    case 'd4': return { chartFixture: CHART_FIXTURES.d4.chart, fixtureLabel: 'Development fixture' };
    case 'd7': return { chartFixture: CHART_FIXTURES.d7.chart, fixtureLabel: 'Development fixture' };
    case 'd9': return { chartFixture: CHART_FIXTURES.d9.chart, fixtureLabel: 'Development fixture' };
    case 'd10': return { chartFixture: CHART_FIXTURES.d10.chart, fixtureLabel: 'Development fixture' };
    case 'dasha': return { dashaFixture: DASHA_FIXTURE.dasha, fixtureLabel: 'Development fixture' };
    default: return {};
  }
}

/**
 * A template printed with fictional sample details, for proofing.
 *
 * This is how the print test sheet is produced: send it to a real inkjet and a
 * real laser and check the watermark actually appears and the border is not
 * clipped. Development only, because it hands out a clean, unpaid document.
 */
export default async function SamplePrintPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string; accent?: string; photo?: string; galleryPhoto?: string; kundli?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();

  const { slug } = await params;
  const { lang, accent, photo, galleryPhoto, kundli: kundliVariant } = await searchParams;
  const def = templateBySlug(slug);
  if (!def) notFound();

  const locale: DocLocale = (DOC_LOCALES as readonly string[]).includes(lang ?? '')
    ? (lang as DocLocale)
    : def.docLocales[0];
  const sample = sampleFor(def.slug, locale);
  const baseData = galleryPhoto === '1' ? withGalleryPhoto(sample) : sample;
  const kundli = kundliVariant === 'north'
    ? SAMPLE_MANUAL
    : kundliVariant === 'south'
      ? { ...SAMPLE_MANUAL, style: 'south' as const }
      : kundliVariant === 'stellium'
        ? SAMPLE_STELLIUM
        : undefined;
  if (kundliVariant && !kundli) notFound();
  const data = kundli ? { ...baseData, kundli } : baseData;
  if (photo === '1') data.photo = { src: TEST_PHOTO, position: '50% 50%' };
  const pages = documentPlan(def, data);
  const ink = accent && /^[0-9a-fA-F]{6}$/.test(accent) ? `#${accent}` : def.accent;
  const frameSrc = def.layout === 'chitra' ? await frameDataUri(def.slug) : undefined;

  return (
    <>
      {pages.map((pageSpec, index) => (
        <div key={`${pageSpec.kind}-${index}`} className="print-sheet">
          <TemplateSheet
            data={data}
            accent={ink}
            page={pageSpec.kind === 'biodata' ? pageSpec.index + 1 as 1 | 2 : 1}
            pageSpec={pageSpec}
            instanceId={`sample-${index}`}
            frameSrc={frameSrc}
            {...(pageSpec.kind === 'kundli' ? proofProps(pageSpec.chartKind) : {})}
          />
        </div>
      ))}
      <PrintReady />
    </>
  );
}
