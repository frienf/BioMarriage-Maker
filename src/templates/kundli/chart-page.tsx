import type { ReactNode } from 'react';
import type { DocLocale } from '../../lib/biodata.ts';
import type { PageTheme } from './page-theme.ts';
import { PAGE } from '../base-parts.tsx';
import { DevotionalChrome } from '../devotional-chrome.tsx';

export type ChartPageProps = {
  theme: PageTheme;
  lang: DocLocale;
  instanceId: string;
  frameSrc?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  reference: ReactNode;
  chartBody: ReactNode;
  detail?: ReactNode;
  method: ReactNode;
  disclaimer: ReactNode;
};

export function ChartPage({
  theme,
  lang,
  instanceId,
  frameSrc,
  title,
  subtitle,
  reference,
  chartBody,
  detail,
  method,
  disclaimer
}: ChartPageProps) {
  const content = (
    <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', height: theme.frame.kind === 'devotional' ? 'auto' : '100%', padding: theme.frame.padding, boxSizing: 'border-box' }}>
      <header data-reference-header style={{ textAlign: 'center', flex: 'none' }}>
        <h1 style={{ margin: 4, fontFamily: theme.head, fontSize: 30, fontWeight: theme.headWeight }}>{title}</h1>
        {subtitle ? <div data-chart-subtitle style={{ fontFamily: theme.head, fontSize: 22, fontWeight: theme.headWeight }}>{subtitle}</div> : null}
        {reference}
      </header>
      <section data-chart-body style={{ minHeight: 450, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        {chartBody}
      </section>
      {detail ? <section data-chart-detail style={{ flex: 'none' }}>{detail}</section> : null}
      <footer data-chart-footer style={{ marginTop: 'auto', textAlign: 'center', fontSize: 11 }}>
        <div data-method>{method}</div>
        <div data-disclaimer style={{ marginTop: 4 }}>{disclaimer}</div>
      </footer>
    </div>
  );

  return (
    <article lang={lang} id={`kundli-${instanceId}`} style={{ ...PAGE, background: theme.paper, color: theme.ink, fontFamily: theme.body }}>
      {theme.frame.kind === 'artwork' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={frameSrc ?? theme.frame.artworkSrc} alt="" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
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
