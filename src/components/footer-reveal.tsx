'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useMotionValueEvent, useScroll, type MotionStyle } from 'motion/react';

export function FooterReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: marker, offset: ['start end', 'end end'], trackContentSize: true });
  useMotionValueEvent(scrollYProgress, 'change', value => document.body.classList.toggle('footer-reveal-near', value > 0));

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const height = element.offsetHeight;
      document.body.style.setProperty('--footer-reveal-height', `${height}px`);
      document.body.classList.toggle('footer-reveal-active', !media.matches && height > 0 && height <= window.innerHeight && document.documentElement.scrollHeight > window.innerHeight);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    observer.observe(document.body);
    window.addEventListener('resize', update);
    media.addEventListener('change', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      media.removeEventListener('change', update);
      document.body.classList.remove('footer-reveal-active');
      document.body.classList.remove('footer-reveal-near');
      document.body.style.removeProperty('--footer-reveal-height');
    };
  }, []);

  return <>
    <div ref={marker} className="footer-reveal-marker" aria-hidden="true" />
    <motion.div ref={ref} className="footer-reveal" style={{ '--footer-progress': scrollYProgress } as MotionStyle}
      onFocusCapture={() => { if (document.body.classList.contains('footer-reveal-active')) marker.current?.scrollIntoView({ block: 'end', behavior: 'instant' }); }}>
      {children}
    </motion.div>
  </>;
}
