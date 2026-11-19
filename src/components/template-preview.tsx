'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { formatINR } from '@/lib/money';
import type { DocLocale } from '@/lib/biodata';
import { templateBySlug, templateMetadata, templatePreviewLocale } from '@/templates/catalog';
import { withGalleryPhoto } from '@/templates/gallery-sample';
import { ScaledSheet, TemplateSheet } from '@/templates/render';
import { sampleFor } from '@/templates/sample';
import { PreviewZoom } from './preview-zoom';

export function TemplatePreview({ slug }: { slug: string }) {
  const t = useTranslations('gallery');
  const locale = useLocale() as DocLocale;
  const def = templateBySlug(slug);
  if (!def) return null;
  const metadata = templateMetadata(def, locale);
  const data = withGalleryPhoto(sampleFor(slug, templatePreviewLocale(def, locale)));

  return (
    <div className="template-preview-body">
      <div className="template-preview-sheet">
        <PreviewZoom><ScaledSheet width={320} responsive shadow label={t('previewLabel', { name: metadata.title })}>
          <TemplateSheet data={data} accent={def.accent} instanceId={`dialog-${slug}`} />
        </ScaledSheet></PreviewZoom>
      </div>
      <div className="template-preview-info">
        <h2 id="template-preview-title" lang={locale} className="page-title">{metadata.title}</h2>
        <p className="muted" lang={locale}>{metadata.blurb}</p>
        <p className="template-preview-price">{formatINR(def.pricePaise)}</p>
        <Link href={`/templates/${slug}`} className="btn btn-primary btn-lg">{t('viewDetails')}</Link>
      </div>
    </div>
  );
}
