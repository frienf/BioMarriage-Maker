import type { ReactNode } from 'react';
import { DEV_THEMES } from './devotional-themes.ts';
import { FRAME, tileCenters } from './devotional-frame.ts';
import { DeityBand, DeityLogo, DeityTile, Rosette } from './ornaments.tsx';
import type { Motif } from './motifs.ts';

const TILES = tileCenters();

function Frame({ t, motif }: { t: (typeof DEV_THEMES)[Motif]; motif: Motif }) {
  const W = 794;
  const H = 1123;
  const o = FRAME.outer;
  const d = FRAME.band;
  const i = FRAME.inner;
  const run = H - 2 * o - 2 * d;
  const tl = FRAME.tile;
  const unit = 2 * FRAME.bandUnit;
  const units = Array.from({ length: Math.ceil(run / unit) }, (_, k) => k * unit);
  const band = (
    <svg width={d} height={run} overflow="hidden">
      {units.map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <DeityBand motif={motif} c={t.accent} c2={t.accent2} />
        </g>
      ))}
    </svg>
  );
  const gapL = (W - FRAME.figure.w) / 2 - 10;
  const gapR = W - gapL;
  const corners = [
    [o + d / 2, o + d / 2],
    [W - o - d / 2, o + d / 2],
    [o + d / 2, H - o - d / 2],
    [W - o - d / 2, H - o - d / 2]
  ];
  return (
    <svg data-chart-artwork data-chart-artwork-overlap="allowed" aria-hidden="true" width={W} height={H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <g opacity={t.tileOpacity}>
        {TILES.map(({ x, y }) => (
          <g key={`${x}-${y}`} transform={`translate(${x - tl.size / 2} ${y - tl.size / 2})`}>
            <DeityTile motif={motif} c={t.accent} c2={t.accent2} />
          </g>
        ))}
      </g>
      <g fill="none">
        <path d={`M${gapL} ${o} H${o} V${H - o} H${W - o} V${o} H${gapR}`} stroke={t.accent} strokeWidth="3" />
        <path d={`M${i} ${i} H${gapL} M${gapR} ${i} H${W - i} M${i} ${H - i} H${W - i}`} stroke={t.accent2} />
        <path d={`M${o + d} ${o + d} V${H - o - d} M${W - o - d} ${o + d} V${H - o - d}`} stroke={t.accent2} />
      </g>
      {/* Both bands are drawn with x = 0 at the paper edge; the right one is mirrored. */}
      <g transform={`translate(${o} ${o + d})`}>{band}</g>
      <g transform={`translate(${W - o} ${o + d}) scale(-1 1)`}>{band}</g>
      {corners.map(([cx, cy], k) => (
        <Rosette key={k} cx={cx} cy={cy} r={FRAME.rosetteR} c={t.accent} c2={t.accent2} paper={t.paper} />
      ))}
    </svg>
  );
}

export function DevotionalChrome({
  motif,
  instanceId,
  children
}: {
  motif: Motif;
  instanceId: string;
  children: ReactNode;
}) {
  const t = DEV_THEMES[motif];
  return (
    <>
      <Frame t={t} motif={motif} />
      <div
        data-devotional-instance={instanceId}
        style={{
          position: 'relative',
          padding: `${FRAME.figure.top}px ${FRAME.padX}px 32px`,
          display: 'flex',
          flexDirection: 'column',
          gap: 6
        }}
      >
        <header style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, textAlign: 'center' }}>
          <div style={{ width: FRAME.figure.w, height: FRAME.figure.h }}>
            {t.figure ? (
              // Never loading="lazy": page 2 is off-screen when Chromium prints, so
              // a lazy image would never decode and PrintReady would never fire.
              // eslint-disable-next-line @next/next/no-img-element
              <img data-chart-artwork src={t.figure} alt="" aria-hidden="true" style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }} />
            ) : (
              <div data-chart-artwork style={{ pointerEvents: 'none' }}>
                <DeityLogo motif={motif} c={t.accent} c2={t.accent2} />
              </div>
            )}
          </div>
          <p lang={t.invLang} style={{ margin: 0, fontFamily: t.invFont, fontSize: 15, color: t.accent }}>
            {t.invocation}
          </p>
        </header>
        {children}
      </div>
    </>
  );
}
