'use client';

import { useState, type PointerEvent, type ReactNode } from 'react';
import { motion, useSpring, useTransform, useVelocity } from 'motion/react';
import { Link } from '@/i18n/navigation';
import { springs } from '@/lib/motion-tokens';

type StyleItem = { slug: string; title: string; description: string; preview: ReactNode };

export function StyleLinks({ items }: { items: StyleItem[] }) {
  const [active, setActive] = useState<number | null>(null);
  const x = useSpring(0, springs.gentle);
  const y = useSpring(0, springs.gentle);
  const velocity = useVelocity(x);
  const tilt = useTransform(velocity, [-1200, 1200], [-8, 8]);
  const rotate = useSpring(tilt, springs.gentle);

  function move(event: PointerEvent<HTMLAnchorElement>, first = false) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 800px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const minX = Math.max(8, Math.min(bounds.left + 520, window.innerWidth - 192));
    const progress = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const nextX = minX + progress * (window.innerWidth - 192 - minX);
    const nextY = Math.max(8, Math.min(event.clientY + 24, window.innerHeight - 265));
    if (first) { x.jump(nextX); y.jump(nextY); }
    else { x.set(nextX); y.set(nextY); }
  }

  return (
    <>
      <ul className="style-links" data-style-list onPointerLeave={() => setActive(null)}>
        {items.map((item, index) => (
          <li key={item.slug}>
            <Link
              href={`/templates/${item.slug}`}
              className="style-link"
              onFocus={() => setActive(null)}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 800px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
                move(event, active === null);
                setActive(index);
              }}
              onPointerMove={move}
            >
              <span className="style-link-copy">
                <span className="style-link-title">{item.title}</span>
                <span className="style-link-description">{item.description}</span>
              </span>
              <span className="style-link-thumbnail" data-style-thumbnail aria-hidden="true"><span>{item.preview}</span></span>
              <svg className="style-link-arrow" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 10h11M10 5l5 5-5 5" /></svg>
            </Link>
          </li>
        ))}
      </ul>
      {active !== null && (
        <motion.div className="style-link-follower" data-style-follower data-template={items[active].slug} aria-hidden="true" style={{ x, y, rotate }}>
          {items[active].preview}
        </motion.div>
      )}
    </>
  );
}
