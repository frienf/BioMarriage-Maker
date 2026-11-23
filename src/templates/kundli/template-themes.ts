import type { LayoutKind } from '../catalog.ts';

export type TemplateThemeSource = {
  paper: string;
  ink: string;
  accent: string;
  rule: string;
  head: string;
  body: string;
  headWeight: number;
  frame:
    | { kind: 'plain' | 'rule'; padding: string }
    | { kind: 'artwork'; artworkSrc: string; padding: string };
};

export type ArtworkThemeSource = Omit<TemplateThemeSource, 'frame'> & {
  frame: { kind: 'artwork'; artworkSrc: string; padding: string };
};

export const KUMKUM_THEME: TemplateThemeSource = {
  paper: '#FBF6EA',
  ink: '#2A1D18',
  accent: '#7B1E2B',
  rule: '#B48A3E',
  head: 'var(--font-tiro-hi), "Noto Serif Devanagari", Georgia, serif',
  body: 'var(--font-martel), "Noto Serif Devanagari", Georgia, serif',
  headWeight: 400,
  frame: { kind: 'rule', padding: '34px 52px 28px' }
};

export const AKASH_THEME: TemplateThemeSource = {
  paper: '#FFFFFF',
  ink: '#1E2430',
  accent: '#1F3A68',
  rule: '#1F3A68',
  head: 'var(--font-poppins), system-ui, sans-serif',
  body: 'var(--font-hind), "Noto Sans Devanagari", system-ui, sans-serif',
  headWeight: 600,
  frame: { kind: 'plain', padding: '52px 48px 48px' }
};

export const SARAL_THEME: TemplateThemeSource = {
  paper: '#F7F4EC',
  ink: '#2E3230',
  accent: '#4E6853',
  rule: '#DCD8CC',
  head: 'var(--font-mukta), "Noto Sans Devanagari", system-ui, sans-serif',
  body: 'var(--font-mukta), "Noto Sans Devanagari", system-ui, sans-serif',
  headWeight: 300,
  frame: { kind: 'plain', padding: '46px 60px 36px' }
};

export const MAYUR_THEME: TemplateThemeSource = {
  paper: '#FFFDF9',
  ink: '#1F2A2B',
  accent: '#0E4F57',
  rule: '#D8CCAE',
  head: 'var(--font-eczar), Georgia, serif',
  body: 'var(--font-martel), "Noto Serif Devanagari", Georgia, serif',
  headWeight: 600,
  frame: { kind: 'plain', padding: '40px 60px 32px 76px' }
};

export const PARAMPARIK_THEME: TemplateThemeSource = {
  paper: '#FFF8EE',
  ink: '#2B1E16',
  accent: '#8A2A1C',
  rule: '#E2CBA8',
  head: 'var(--font-tiro-hi), "Noto Serif Devanagari", serif',
  body: 'var(--font-mukta), "Noto Sans Devanagari", sans-serif',
  headWeight: 400,
  frame: { kind: 'plain', padding: '32px 50px 26px' }
};

export const PARAMPARIK_HEAD_MR = 'var(--font-tiro-mr), "Noto Serif Devanagari", serif';

export const T2_THEME: ArtworkThemeSource = {
  paper: '#F5F0E4',
  ink: '#2A3028',
  accent: '#145250',
  rule: '#C5A561',
  head: 'Georgia, "Noto Serif Devanagari", serif',
  body: 'Georgia, "Noto Serif Devanagari", serif',
  headWeight: 400,
  frame: { kind: 'artwork', artworkSrc: '/Design Template/image_404a553f.jpg', padding: '305px 50px 36px 240px' }
};

export const T3_THEME: ArtworkThemeSource = {
  paper: '#F0E6CC',
  ink: '#3A2416',
  accent: '#8A5A30',
  rule: '#D8B88A',
  head: 'Georgia, "Noto Serif Devanagari", serif',
  body: 'Georgia, "Noto Serif Devanagari", serif',
  headWeight: 400,
  frame: { kind: 'artwork', artworkSrc: '/Design Template/image_9372ce8f.jpg', padding: '340px 70px 58px' }
};

export const T4_THEME: ArtworkThemeSource = {
  paper: '#EAE0C8',
  ink: '#3A2A1C',
  accent: '#5A3A2B',
  rule: '#D8B88A',
  head: 'Georgia, "Noto Serif Devanagari", serif',
  body: 'Georgia, "Noto Serif Devanagari", serif',
  headWeight: 400,
  frame: { kind: 'artwork', artworkSrc: '/Design Template/image_30039c0.jpg', padding: '438px 50px 123px 110px' }
};

export const LAYOUT_THEMES: Partial<Record<LayoutKind, TemplateThemeSource>> = {
  kumkum: KUMKUM_THEME,
  akash: AKASH_THEME,
  saral: SARAL_THEME,
  mayur: MAYUR_THEME,
  paramparik: PARAMPARIK_THEME,
  t2: T2_THEME,
  t3: T3_THEME,
  t4: T4_THEME
};
