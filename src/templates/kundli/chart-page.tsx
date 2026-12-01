import type { ReactNode } from 'react';
import type { DocLocale } from '../../lib/biodata.ts';
import type { ChartKind } from '../../lib/kundli/charts/types.ts';
import type { PageTheme } from './page-theme.ts';
import { PAGE } from '../base-parts.tsx';
import { DevotionalChrome } from '../devotional-chrome.tsx';
import { ARTWORK_OBJECT_FIT, DECORATIVE_ARTWORK_PROPS } from '../artwork.ts';
import { chartPageLayout, REFERENCE_CHART_SIZE } from './chart-layout.ts';

export type ChartPageProps = {
  theme: PageTheme;
  lang: DocLocale;
  instanceId: string;
  chartId?: ChartKind;
  frameSrc?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  reference: ReactNode;
  chartBody: ReactNode;
  detail?: ReactNode;
  method: ReactNode;
  disclaimer: ReactNode;
  bodyHeight?: number;
  detailHeight?: number;
  compact?: boolean;
  scaleBody?: boolean;
};

export function ChartPage({
  theme,
  lang,
  instanceId,
  chartId,
  frameSrc,
  title,
  subtitle,
  reference,
  chartBody,
  detail,
  method,
  disclaimer,
  bodyHeight,
  detailHeight,
  compact,
  scaleBody = false
}: ChartPageProps) {
  const layout = chartPageLayout(theme.frame, bodyHeight, detailHeight);
  const dense = compact ?? layout.compact;
  const visualHeight = bodyHeight ?? layout.chartSize;
  const content = (
    <div data-chart-shell style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', height: theme.frame.kind === 'devotional' ? undefined : '100%', minHeight: 0, padding: theme.frame.padding, boxSizing: 'border-box' }}>
      <header data-reference-header style={{ textAlign: 'center', flex: 'none' }}>
        <h1 id={`kundli-title-${instanceId}`} style={{ margin: 4, fontFamily: theme.head, fontSize: dense ? 24 : 30, fontWeight: theme.headWeight, lineHeight: 1.1 }}>{title}</h1>
        {subtitle ? <div data-chart-subtitle style={{ fontFamily: theme.head, fontSize: dense ? 18 : 22, fontWeight: theme.headWeight, lineHeight: 1.15 }}>{subtitle}</div> : null}
        {reference}
      </header>
      <section data-chart-body data-chart-id={chartId} style={{ height: visualHeight, minHeight: visualHeight, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <div data-chart-canvas={scaleBody ? true : undefined} style={scaleBody ? { width: REFERENCE_CHART_SIZE, height: REFERENCE_CHART_SIZE, flex: '0 0 auto', transform: `scale(${visualHeight / REFERENCE_CHART_SIZE})`, transformOrigin: '0 0' } : { width: '100%', height: '100%', minHeight: 0, overflow: 'hidden' }}>
          {chartBody}
        </div>
      </section>
      {detail ? <section data-chart-detail style={{ flex: 'none', zoom: dense ? 0.8 : undefined }}>{detail}</section> : null}
      <footer data-chart-footer style={{ marginTop: 'auto', textAlign: 'center', fontSize: dense ? 10 : 11 }}>
        <div data-method>{method}</div>
        <div data-disclaimer style={{ marginTop: 4 }}>{disclaimer}</div>
      </footer>
    </div>
  );

  return (
    <article lang={lang} id={`kundli-${instanceId}`} aria-labelledby={`kundli-title-${instanceId}`} data-chart-frame={theme.frame.kind} data-chart-fit={layout.overflow <= 0 ? 'fit' : 'overflow'} style={{ ...PAGE, background: theme.paper, color: theme.ink, fontFamily: theme.body }}>
      {theme.frame.kind === 'artwork' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img data-chart-artwork data-chart-artwork-overlap="allowed" src={frameSrc ?? theme.frame.artworkSrc} {...DECORATIVE_ARTWORK_PROPS} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: ARTWORK_OBJECT_FIT, pointerEvents: 'none' }} />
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
