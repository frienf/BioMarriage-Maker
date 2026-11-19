'use client';

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { clampZoom, zoomScroll } from '@/lib/preview-zoom';

export function PreviewZoom({ children }: { children: ReactNode }) {
  const t = useTranslations('previewZoom');
  const viewport = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(1);
  const pending = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);
  useLayoutEffect(() => {
    if (viewport.current && pending.current) {
      viewport.current.scrollLeft = pending.current.x;
      viewport.current.scrollTop = pending.current.y;
      pending.current = null;
    }
  }, [zoom]);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    let pinch: { distance: number; zoom: number } | null = null;
    const distance = (touches: TouchList) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    const start = (event: TouchEvent) => {
      if (event.touches.length === 2) pinch = { distance: distance(event.touches), zoom: zoomRef.current };
    };
    const move = (event: TouchEvent) => {
      if (!pinch || event.touches.length !== 2 || !pinch.distance) return;
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const x = (event.touches[0].clientX + event.touches[1].clientX) / 2 - rect.left;
      const y = (event.touches[0].clientY + event.touches[1].clientY) / 2 - rect.top;
      changeZoom(pinch.zoom * distance(event.touches) / pinch.distance, x, y);
    };
    const end = (event: TouchEvent) => { if (event.touches.length < 2) pinch = null; };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, []);

  function changeZoom(value: number, x?: number, y?: number) {
    const el = viewport.current;
    if (!el) return;
    const next = clampZoom(value);
    if (next === zoomRef.current) return;
    const previous = pending.current ?? { x: el.scrollLeft, y: el.scrollTop };
    pending.current = {
      x: zoomScroll(previous.x, x ?? el.clientWidth / 2, zoomRef.current, next),
      y: zoomScroll(previous.y, y ?? el.clientHeight / 2, zoomRef.current, next)
    };
    zoomRef.current = next;
    setZoom(next);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0 || zoomRef.current === 1) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, left: event.currentTarget.scrollLeft, top: event.currentTarget.scrollTop };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    event.currentTarget.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
    event.currentTarget.scrollTop = drag.current.top - (event.clientY - drag.current.y);
  }

  return (
    <div className="preview-zoom">
      {ready && <div className="preview-zoom-controls" role="group" aria-label={t('controls')}>
        <button type="button" onClick={() => changeZoom(zoomRef.current - 0.25)} disabled={zoom <= 1} aria-label={t('out')}>−</button>
        <output aria-live="polite" aria-atomic="true">{Math.round(zoom * 100)}%</output>
        <button type="button" onClick={() => changeZoom(zoomRef.current + 0.25)} disabled={zoom >= 3} aria-label={t('in')}>+</button>
        <button type="button" onClick={() => changeZoom(1)} disabled={zoom === 1}>{t('reset')}</button>
      </div>}
      <div ref={viewport} className="preview-zoom-viewport" style={{ touchAction: zoom > 1 ? 'pan-x pan-y' : 'pan-y', overflow: zoom > 1 ? 'auto' : 'hidden' }} tabIndex={zoom > 1 ? 0 : undefined} role={zoom > 1 ? 'region' : undefined} aria-label={zoom > 1 ? t('pan') : undefined}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
        <div className="preview-zoom-size" style={{ width: `${zoom * 100}%` }}>
          <div style={{ width: `${100 / zoom}%`, transform: `scale(${zoom})`, transformOrigin: 'top left' }}>{children}</div>
        </div>
      </div>
    </div>
  );
}
