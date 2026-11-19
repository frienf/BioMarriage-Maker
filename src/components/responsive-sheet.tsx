'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export function ResponsiveSheet({ width, children }: { width: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => element.style.setProperty('--sheet-scale', String(element.clientWidth / 794));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="responsive-sheet" style={{ width: '100%', maxWidth: width, aspectRatio: '794 / 1123', '--sheet-scale': width / 794 } as CSSProperties}>
      {children}
    </div>
  );
}
