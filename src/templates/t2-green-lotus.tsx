import type { Biodata } from '@/lib/biodata';
import { buildSections } from './rows';
import { labelsFor } from './labels';
import { PAGE, PortraitPhoto } from './base-parts';
import { ARTWORK_OBJECT_FIT, DECORATIVE_ARTWORK_PROPS } from './artwork';
import { T2_THEME } from './kundli/template-themes';

/** T2 — Green lotus (full decorative background, circle photo, deity figure, left lotus strip).
 *  Source: Design Template/image_404a553f.jpg (864x1232, ratio 0.7013 — A4 pass within 1%).
 *  Art = single flattened raster; photo/content = code only.
 */
export function T2Template({ data, accent = T2_THEME.accent, lazyArtwork = false }: { data: Biodata; accent?: string; lazyArtwork?: boolean }) {
  const l = labelsFor(data.docLocale);
  const b = buildSections(data);
  // Measured positions: photo circle (549,101,723,273) w174 h173; Lakshmi figure (332,64,495,228);
  // content full-width from y27 to y1089; left content must clear lotus strip (~sheet x270 => left margin ~220-240); bottom at gold line ~y1089.
  const photoSlot = { left: 549, top: 101, width: 174, height: 173, shape: 'circle' as const };

  return (
    <article lang={data.docLocale} style={{ ...PAGE, position: 'relative', overflow: 'hidden', background: T2_THEME.paper, color: T2_THEME.ink, fontFamily: T2_THEME.body, fontSize: 14, lineHeight: 1.36 }}>
      {/* Background decorative art */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/Design Template/image_404a553f.jpg" loading={lazyArtwork ? 'lazy' : 'eager'} {...DECORATIVE_ARTWORK_PROPS} alt="" aria-hidden="true" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: ARTWORK_OBJECT_FIT, pointerEvents: 'none', display: 'block' }} />

      {/* Photo mask: circle opening at drawn frame */}
      <PortraitPhoto data={data} alt={l.photoPlaceholder} width={photoSlot.width} height={photoSlot.height} tint="#F1E6D8" silhouette="#DCC8B2" style={{ position: 'absolute', left: photoSlot.left, top: photoSlot.top, borderRadius: '50%', border: `2px solid ${accent}` }} />

      {/* Deity figure exclusion zone (top-center) — content avoids this horizontally; content starts lower vertically */}
      {/* Begin below the deity and portrait; keep clear of the lotus strip. */}
      <div style={{ position: 'relative', padding: '305px 50px 36px 240px' }}>
        <header style={{ textAlign: 'center', marginBottom: 16 }}>
          <h1 style={{ margin: '0 0 4px', fontFamily: T2_THEME.head, fontWeight: T2_THEME.headWeight, fontSize: 28, lineHeight: 1.15, color: accent }}>{b.name}</h1>
          {b.subtitle ? <p style={{ margin: 0, fontSize: 13, color: '#5A7868' }}>{b.subtitle}</p> : null}
        </header>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }}>
          {b.personal.rows.length ? (
            <section>
              <h2 style={{ margin: '0 0 6px', fontFamily: T2_THEME.head, fontWeight: 600, fontSize: 16, color: accent, borderBottom: `1px solid ${T2_THEME.rule}`, paddingBottom: 4 }}>{b.personal.title}</h2>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '130px minmax(0,1fr)', gap: '2px 14px', fontSize: 13 }}>
                {b.personal.rows.map((r, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: 'subgrid', gridColumn: '1 / -1' }}>
                    <dt style={{ color: '#6B7A58' }}>{r.l}</dt>
                    <dd style={{ margin: 0 }}>{r.v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
          {b.about.text ? (
            <section style={{ borderTop: `1px solid ${T2_THEME.rule}`, paddingTop: 12 }}>
              <h2 style={{ margin: '0 0 6px', fontFamily: T2_THEME.head, fontWeight: 600, fontSize: 16, color: accent }}>{b.about.title}</h2>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.42, textWrap: 'pretty' }}>{b.about.text}</p>
            </section>
          ) : null}
          {b.contact.rows.length ? (
            <section style={{ borderTop: `1px solid ${T2_THEME.rule}`, paddingTop: 12 }}>
              <h2 style={{ margin: '0 0 6px', fontFamily: T2_THEME.head, fontWeight: 600, fontSize: 16, color: accent }}>{b.contact.title}</h2>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '130px minmax(0,1fr)', gap: '2px 14px', fontSize: 13 }}>
                {b.contact.rows.map((r, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: 'subgrid', gridColumn: '1 / -1' }}>
                    <dt style={{ color: '#6B7A58' }}>{r.l}</dt>
                    <dd style={{ margin: 0 }}>{r.v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}
