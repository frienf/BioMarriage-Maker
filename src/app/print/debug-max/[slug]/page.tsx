import { notFound } from 'next/navigation';
import type { DocLocale } from '@/lib/biodata';
import { DOC_LOCALES } from '@/lib/biodata';
import { templateBySlug } from '@/templates/catalog';
import { TemplateSheet } from '@/templates/render';
import { frameDataUri } from '@/templates/chitra-art';
import { PrintReady } from '../../[token]/print-ready';

/** Debug-only: render an arbitrary biodata JSON from searchParams. Not a secret; dev only. */
export default async function DebugMaxPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string; data?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();

  const { slug } = await params;
  const { lang, data } = await searchParams;
  const def = templateBySlug(slug);
  if (!def) notFound();
  if (!data) notFound();

  const parsed = JSON.parse(data);
  const locale: DocLocale = (DOC_LOCALES as readonly string[]).includes(lang ?? '')
    ? (lang as DocLocale)
    : def.docLocales[0];
  const payload = { ...parsed, templateSlug: def.slug, docLocale: locale };
  const pages: Array<1 | 2> = def.pages === 2 ? [1, 2] : [1];
  const frameSrc = def.layout === 'chitra' ? await frameDataUri(def.slug) : undefined;

  return (
    <>
      {pages.map((page) => (
        <div key={page} className="print-sheet">
          <TemplateSheet data={payload} page={page} instanceId={`debug-${page}`} frameSrc={frameSrc} />
        </div>
      ))}
      <PrintReady />
    </>
  );
}
