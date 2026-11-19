'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { springs } from '@/lib/motion-tokens';

type Toast = { id: number; message: string; kind: 'success' | 'error' };
type Notify = (message: string, kind?: Toast['kind']) => void;
const ToastContext = createContext<Notify>(() => {});

export function useToast() { return useContext(ToastContext); }

function ToastItem({ toast, index, paused, reduced, dismiss, label }: {
  toast: Toast; index: number; paused: boolean; reduced: boolean; dismiss: (id: number) => void; label: string;
}) {
  useEffect(() => {
    if (paused || toast.kind === 'error') return;
    const timer = window.setTimeout(() => dismiss(toast.id), 7000);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.kind, paused, dismiss]);

  return <motion.li className={`toast-item toast-${toast.kind}`} layout={!reduced}
    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
    animate={reduced ? { opacity: 1, transform: 'none' } : { opacity: Math.max(0.9, 1 - index * 0.03), scale: 1 - Math.min(index, 3) * 0.015, x: -Math.min(index, 3) * 4, y: 0, rotateX: -Math.min(index, 3), transformPerspective: 600 }}
    exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }} transition={reduced ? { duration: 0 } : springs.snappy}>
    <span>{toast.message}</span>
    <button type="button" onClick={() => dismiss(toast.id)} aria-label={label}>×</button>
  </motion.li>;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('toast');
  const [items, setItems] = useState<Toast[]>([]);
  const [announcement, setAnnouncement] = useState<Toast | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const nextId = useRef(0);
  const dismiss = useCallback((id: number) => {
    setFocused(false);
    setItems(current => current.filter(item => item.id !== id));
  }, []);
  const notify = useCallback<Notify>((message, kind = 'success') => {
    const item = { id: ++nextId.current, message, kind };
    setItems(current => [item, ...current]);
    setAnnouncement(item);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return <ToastContext.Provider value={notify}>
    {children}
    <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">{announcement && <span key={announcement.id}>{announcement.message}</span>}</div>
    <div className="toast-viewport" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <ul aria-label={t('notifications')}>
        <AnimatePresence initial={false}>{items.map((item, index) => <ToastItem key={item.id} toast={item} index={index} paused={hovered || focused} reduced={reduced} dismiss={dismiss} label={t('dismiss')} />)}</AnimatePresence>
      </ul>
    </div>
  </ToastContext.Provider>;
}
