'use client';

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { createConfetti } from '@/lib/order-confetti';
import { motionTokens, springs } from '@/lib/motion-tokens';

type Particle = ReturnType<typeof createConfetti>[number];

export function OrderCelebration({ href, downloadLabel, celebrateLabel, onDownload }: {
  href: string;
  downloadLabel: string;
  celebrateLabel: string;
  onDownload: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [burst, setBurst] = useState<{ id: number; x: number; y: number; particles: Particle[] } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const sequence = useRef(0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(media.matches);
      if (media.matches) setBurst(null);
    };
    update();
    setReady(true);
    media.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      window.clearTimeout(timer.current);
    };
  }, []);

  function celebrate(event: MouseEvent<HTMLElement>) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    window.clearTimeout(timer.current);
    setBurst({ id: ++sequence.current, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, particles: createConfetti() });
    timer.current = window.setTimeout(() => setBurst(null), 2000);
  }

  const press = reduced ? undefined : { scale: motionTokens.scale.press };
  return <>
    <motion.a className="btn btn-primary btn-lg" href={href} style={{ alignSelf: 'start' }} whileTap={press} transition={springs.snappy}
      onClick={(event) => { celebrate(event); onDownload(); }}>
      {downloadLabel}
    </motion.a>
    {ready && <motion.button type="button" className="btn btn-outline-brand" style={{ alignSelf: 'start' }} whileTap={press} transition={springs.snappy} onClick={celebrate}>
      {celebrateLabel}
    </motion.button>}
    {burst && <div key={burst.id} className="order-confetti" aria-hidden="true">
      {burst.particles.map((particle, index) => <i key={index} className={`order-confetti-piece order-confetti-color-${particle.color}`}
        style={{ left: burst.x, top: burst.y, '--x': `${particle.x}px`, '--rise': `${-particle.rise}px`, '--fall': `${particle.fall}px`, '--rotate': `${particle.rotate}deg`, '--duration': `${particle.duration}s` } as CSSProperties} />)}
    </div>}
  </>;
}
