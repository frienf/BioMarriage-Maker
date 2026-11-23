import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES, templateBySlug } from '../src/templates/catalog.ts';
import { CHITRA_FRAMES } from '../src/templates/chitra-frames.ts';
import { DEV_THEMES } from '../src/templates/devotional-themes.ts';
import { pageThemeFor } from '../src/templates/kundli/page-theme.ts';
import { LAYOUT_THEMES, PARAMPARIK_HEAD_MR, T2_THEME, T3_THEME, T4_THEME } from '../src/templates/kundli/template-themes.ts';

function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('every template theme has a complete frame-aware presentation', () => {
  for (const def of TEMPLATES) {
    const theme = pageThemeFor(def);
    assert.match(theme.paper, /^#[0-9A-Fa-f]{6}$/);
    assert.match(theme.ink, /^#[0-9A-Fa-f]{6}$/);
    assert.match(theme.accent, /^#[0-9A-Fa-f]{6}$/);
    assert.match(theme.rule, /^#[0-9A-Fa-f]{6}$/);
    assert.ok(theme.head);
    assert.ok(theme.body);
    assert.ok(['plain', 'rule', 'devotional', 'artwork'].includes(theme.frame.kind));
    assert.ok(theme.frame.padding);
    assert.ok(contrast(theme.paper, theme.accent) >= 4.5, `${def.slug} accent`);
    assert.ok(contrast(theme.paper, theme.ink) >= 4.5, `${def.slug} ink`);
  }
});

test('devotional templates retain their motif theme and devotional frame', () => {
  for (const def of TEMPLATES.filter((template) => template.layout === 'devotional')) {
    assert.ok(def.motif);
    const theme = pageThemeFor(def);
    const source = DEV_THEMES[def.motif];
    assert.deepEqual(theme.frame, { kind: 'devotional', motif: def.motif, padding: '0' });
    assert.equal(theme.paper, source.paper);
    assert.equal(theme.ink, source.ink);
    assert.equal(theme.head, source.head);
    assert.equal(theme.body, source.body);
  }
});

test('chitra templates use their artwork source and frame colours', () => {
  for (const def of TEMPLATES.filter((template) => template.layout === 'chitra')) {
    const frame = CHITRA_FRAMES[def.slug];
    assert.ok(frame, `${def.slug} frame`);
    const theme = pageThemeFor(def);
    assert.deepEqual(theme.frame, {
      kind: 'artwork',
      artworkSrc: `/frames/${def.slug}.jpg`,
      padding: `${frame.text.top}px ${frame.text.right}px ${frame.text.bottom}px ${frame.text.left}px`
    });
    assert.equal(theme.paper, frame.paper);
    assert.equal(theme.accent, frame.accent);
    assert.equal(theme.rule, frame.rule);
    assert.equal(theme.ink, frame.ink);
  }
});

test('accentOverride replaces the accent for non-devotional templates', () => {
  const def = TEMPLATES.find((template) => template.layout === 'kumkum');
  assert.ok(def);
  assert.equal(pageThemeFor(def, '#123456').accent, '#123456');
});

test('catalogue families keep their renderer presentation tokens', () => {
  for (const def of TEMPLATES.filter((template) => template.layout in LAYOUT_THEMES)) {
    const source = LAYOUT_THEMES[def.layout];
    assert.ok(source, `${def.slug} theme source`);
    const theme = pageThemeFor(def);
    assert.equal(theme.paper, source.paper, `${def.slug} paper`);
    assert.equal(theme.ink, source.ink, `${def.slug} ink`);
    assert.equal(theme.accent, def.accent ?? source.accent, `${def.slug} accent`);
    assert.equal(theme.rule, source.rule === source.accent ? theme.accent : source.rule, `${def.slug} rule`);
    assert.equal(theme.head, def.collection === 'marathi' ? PARAMPARIK_HEAD_MR : source.head, `${def.slug} heading font`);
    assert.equal(theme.body, source.body, `${def.slug} body font`);
    assert.equal(theme.headWeight, source.headWeight, `${def.slug} heading weight`);
    assert.deepEqual(theme.frame, source.frame, `${def.slug} frame identity`);
  }
});

test('legacy full-art entries keep their artwork frame identity', () => {
  for (const slug of ['t2-green-lotus', 't3-murugan-vel']) {
    const def = templateBySlug(slug);
    assert.ok(def, `${slug} catalogue entry`);
    const source = LAYOUT_THEMES[def.layout];
    assert.ok(source, `${slug} theme source`);
    const theme = pageThemeFor(def);
    assert.equal(theme.frame.kind, 'artwork', `${slug} frame kind`);
    assert.deepEqual(theme.frame, source.frame, `${slug} artwork identity`);
  }
});

test('legacy artwork renderers and Kundli themes share frame tokens', () => {
  for (const [slug, source] of [
    ['t2-green-lotus', T2_THEME],
    ['t3-murugan-vel', T3_THEME],
    ['t4-stone-arch', T4_THEME]
  ] as const) {
    const def = templateBySlug(slug);
    assert.ok(def, `${slug} catalogue entry`);
    const frame = pageThemeFor(def).frame;
    assert.equal(frame.kind, 'artwork', `${slug} frame kind`);
    assert.deepEqual(frame, source.frame, `${slug} frame tokens`);
  }
});
