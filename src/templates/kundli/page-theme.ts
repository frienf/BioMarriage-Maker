import type { Motif } from '../motifs.ts';
import type { TemplateDef } from '../catalog.ts';
import { CHITRA_FRAMES } from '../chitra-frames.ts';
import { DEV_THEMES } from '../devotional-themes.ts';
import { LAYOUT_THEMES, PARAMPARIK_HEAD_MR } from './template-themes.ts';

export type PageTheme = {
  paper: string;
  ink: string;
  accent: string;
  rule: string;
  head: string;
  body: string;
  headWeight: number;
  frame:
    | { kind: 'plain' | 'rule'; padding: string }
    | { kind: 'devotional'; motif: Motif; padding: string }
    | { kind: 'artwork'; artworkSrc: string; padding: string };
  invocation?: { text: string; lang: string; font: string };
};

const DEFAULT_PADDING = '28px';

export function defaultPageTheme(accent = '#7B1E2B'): PageTheme {
  return {
    paper: '#FFFFFF',
    ink: '#1C1B1A',
    accent,
    rule: accent,
    head: 'var(--font-eczar), Georgia, serif',
    body: 'var(--font-mukta), system-ui, sans-serif',
    headWeight: 600,
    frame: { kind: 'plain', padding: DEFAULT_PADDING }
  };
}

export function pageThemeFor(def: TemplateDef, accentOverride?: string): PageTheme {
  if (def.layout === 'devotional' && def.motif) {
    const source = DEV_THEMES[def.motif];
    return {
      paper: source.paper,
      ink: source.ink,
      accent: source.accent,
      rule: source.accent2,
      head: source.head,
      body: source.body,
      headWeight: source.headWeight,
      frame: { kind: 'devotional', motif: def.motif, padding: '0' },
      invocation: {
        text: source.invocation,
        lang: source.invLang,
        font: source.invFont
      }
    };
  }

  if (def.layout === 'chitra') {
    const frame = CHITRA_FRAMES[def.slug];
    const source = frame ? DEV_THEMES[frame.motif] : undefined;
    if (frame && source) {
      return {
        paper: frame.paper,
        ink: frame.ink,
        accent: frame.accent,
        rule: frame.rule,
        head: source.head,
        body: source.body,
        headWeight: source.headWeight,
        frame: {
          kind: 'artwork',
          artworkSrc: `/frames/${def.slug}.jpg`,
          padding: `${frame.text.top}px ${frame.text.right}px ${frame.text.bottom}px ${frame.text.left}px`
        }
      };
    }
  }

  const source = LAYOUT_THEMES[def.layout as keyof typeof LAYOUT_THEMES];
  if (source) {
    const accent = accentOverride ?? def.accent ?? source.accent;
    return {
      ...source,
      accent,
      rule: source.rule === source.accent ? accent : source.rule,
      head: def.layout === 'paramparik' && def.collection === 'marathi' ? PARAMPARIK_HEAD_MR : source.head
    };
  }

  return defaultPageTheme(accentOverride ?? def.accent);
}
