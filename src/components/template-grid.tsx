'use client';

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { TemplatePreview } from './template-preview';

/**
 * The gallery grid.
 *
 * Filtering is still URL state, so the server renders the right set and the
 * chips work with JavaScript off. This only adds what a page reload cannot do:
 * when a filter changes, the surviving cards travel to their new positions
 * instead of the grid snapping.
 *
 * `layout="position"` on purpose: the cards never change size, and animating
 * size would scale-correct the A4 preview inside them, which distorts it.
 */
export function TemplateGrid({ items }: { items: Array<{ slug: string; node: ReactNode }> }) {
  const t = useTranslations('gallery');
  const [selected, setSelected] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLAnchorElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    if (selected) closeRef.current?.focus();
  }, [selected]);

  function openPreview(event: MouseEvent<HTMLLIElement>, slug: string) {
    const link = (event.target as HTMLElement).closest('a');
    const dialog = dialogRef.current;
    if (!link || !dialog || typeof dialog.showModal !== 'function' || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    try { dialog.showModal(); } catch { return; }
    event.preventDefault();
    event.stopPropagation();
    openerRef.current = link;
    setSelected(slug);
  }

  return (
    <>
    <ul className="grid-cards gallery-cards">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => (
          <motion.li
            key={item.slug}
            layout="position"
            layoutId={reduceMotion ? undefined : `gallery-card-${item.slug}`}
            onClickCapture={(event) => openPreview(event, item.slug)}
            initial={{ opacity: 0, scale: motionTokens.scale.subtle }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: motionTokens.scale.subtle }}
            transition={{ layout: springs.snappy, duration: motionTokens.duration.fast }}
            style={{ display: 'flex' }}
          >
            {item.node}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
    <dialog
      ref={dialogRef}
      className="template-dialog"
      aria-labelledby="template-preview-title"
      onCancel={(event) => { event.preventDefault(); setSelected(null); }}
      onClose={() => openerRef.current?.focus({ preventScroll: true })}
      onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}
    >
      <AnimatePresence onExitComplete={() => dialogRef.current?.close()}>
        {selected && (
          <motion.div
            key={selected}
            className="template-dialog-card"
            layoutId={reduceMotion ? undefined : `gallery-card-${selected}`}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { layout: springs.gentle, duration: motionTokens.duration.fast }}
          >
            <button ref={closeRef} type="button" className="template-dialog-close" onClick={() => setSelected(null)} aria-label={t('closePreview')}>×</button>
            <TemplatePreview slug={selected} />
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
    </>
  );
}
