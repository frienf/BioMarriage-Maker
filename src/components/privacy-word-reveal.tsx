'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionStyle, type MotionValue } from 'motion/react';

function Word({ word, index, count, progress }: { word: string; index: number; count: number; progress: MotionValue<number> }) {
  const start = count <= 1 ? 0 : index / (count - 1) * 0.8;
  const emphasis = useTransform(progress, [start, start + 0.2], [0, 1]);
  return <motion.span style={{ '--word-progress': emphasis } as MotionStyle}>{word}</motion.span>;
}

export function PrivacyWordReveal({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 90%', 'end 40%'] });
  const tokens = text.split(/(\s+)/);
  const count = tokens.filter(token => token && !/^\s+$/.test(token)).length;
  let index = 0;

  return <p ref={ref} className="lede privacy-word-reveal" style={{ maxWidth: '28em' }}>
    <span className="visually-hidden">{text}</span>
    <span aria-hidden="true">{tokens.map((token, tokenIndex) => /^\s+$/.test(token) || !token
      ? token
      : <Word key={tokenIndex} word={token} index={index++} count={count} progress={scrollYProgress} />)}</span>
  </p>;
}
