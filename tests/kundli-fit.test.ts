import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEMPLATES } from '../src/templates/catalog.ts';
import { CHITRA_FRAMES } from '../src/templates/chitra-frames.ts';
import { LAYOUT_THEMES } from '../src/templates/kundli/template-themes.ts';
import { pageThemeFor } from '../src/templates/kundli/page-theme.ts';
import { chartPageLayout, parsePagePadding } from '../src/templates/kundli/chart-layout.ts';
import { ARTWORK_OBJECT_FIT, DECORATIVE_ARTWORK_PROPS } from '../src/templates/artwork.ts';
import { DASHA_FIXTURE } from '../src/lib/kundli/charts/fixtures.ts';
import { isVisibleLocalizedSubPeriod } from '../src/lib/kundli/dasha-render-check.ts';

test('chart layouts fit inside A4 for every frame kind', () => {
  const defs = [
    TEMPLATES.find((def) => def.layout === 'kumkum'),
    TEMPLATES.find((def) => def.layout === 'akash'),
    TEMPLATES.find((def) => def.layout === 'devotional'),
    TEMPLATES.find((def) => def.layout === 'chitra')
  ];
  for (const def of defs) {
    assert.ok(def);
    const layout = chartPageLayout(pageThemeFor(def).frame);
    assert.ok(layout.overflow <= 0, `${def.layout} overflows by ${layout.overflow}px`);
  }
});

test('Dasha proof uses expanded fixture content and nested rendered fit checks', () => {
  assert.equal(DASHA_FIXTURE.dasha.length, 5);
  assert.ok(DASHA_FIXTURE.dasha.some((period) => period.subPeriod));
  const checker = readFileSync(new URL('../scripts/kundli-check.ts', import.meta.url), 'utf8');
  const proofRoute = readFileSync(new URL('../src/app/print/sample-kundli/[variant]/page.tsx', import.meta.url), 'utf8');
  assert.match(proofRoute, /const chartKind: ChartKind = chart === 'd2' \? 'd2' : variant === 'dasha' \? 'dasha' : 'd1'/);
  assert.match(proofRoute, /DASHA_FIXTURE/);
  assert.match(checker, /data-chart-timeline/);
  assert.match(checker, /data-chart-detail/);
  assert.match(checker, /overlapsRegions/);
  assert.match(checker, /scrollHeight/);
  assert.match(checker, /clientHeight/);
  assert.match(checker, /setViewportSize/);
  assert.match(checker, /emulateMedia/);
  assert.match(checker, /effectiveOpacity/);
  assert.match(checker, /hiddenAncestor/);
  assert.match(checker, /clipped/);
  assert.match(checker, /innerText/);
  assert.match(checker, /hiddenDescendant/);
  assert.match(checker, /containedInTimeline/);
  assert.match(checker, /containedInBody/);
  assert.match(checker, /containedInSheet/);
  assert.match(proofRoute, /dashaFixture: DASHA_FIXTURE\.dasha/);
  assert.match(proofRoute, /fixture: true as const/);
});

test('hidden Dasha text cannot satisfy the localized visibility check', () => {
  assert.equal(isVisibleLocalizedSubPeriod({
    renderedText: 'Sub-period: Mercury',
    label: 'Sub-period',
    display: 'block',
    visibility: 'visible',
    effectiveOpacity: 1,
    hiddenAncestor: true,
    hiddenDescendant: false,
    clipped: false,
    width: 100,
    height: 20,
    containedInTimeline: true,
    containedInBody: true,
    containedInSheet: true
  }), false);
});

test('hidden Dasha descendants cannot satisfy the localized visibility check', () => {
  assert.equal(isVisibleLocalizedSubPeriod({
    renderedText: 'Sub-period: Mercury',
    label: 'Sub-period',
    display: 'block',
    visibility: 'visible',
    effectiveOpacity: 1,
    hiddenAncestor: false,
    hiddenDescendant: true,
    clipped: false,
    width: 100,
    height: 20,
    containedInTimeline: true,
    containedInBody: true,
    containedInSheet: true
  }), false);
});

test('Dasha text outside its rendered containers cannot satisfy visibility', () => {
  assert.equal(isVisibleLocalizedSubPeriod({
    renderedText: 'Sub-period: Mercury',
    label: 'Sub-period',
    display: 'block',
    visibility: 'visible',
    effectiveOpacity: 1,
    hiddenAncestor: false,
    clipped: false,
    width: 100,
    height: 20,
    hiddenDescendant: false,
    containedInTimeline: false,
    containedInBody: true,
    containedInSheet: true
  }), false);
});

test('ChartPage keeps the shared A4 overflow policy', () => {
  const page = readFileSync(new URL('../src/templates/base-parts.tsx', import.meta.url), 'utf8');
  const chartPage = readFileSync(new URL('../src/templates/kundli/chart-page.tsx', import.meta.url), 'utf8');
  assert.match(page, /overflow:\s*['"]hidden['"]/);
  assert.doesNotMatch(chartPage, /overflow:\s*['"]visible['"]/);
});

test('every artwork theme has deterministic A4 chart fit', () => {
  for (const source of Object.values(LAYOUT_THEMES).filter((theme) => theme.frame.kind === 'artwork')) {
    const layout = chartPageLayout(source.frame);
    assert.ok(layout.overflow <= 0, `${source.frame.padding} artwork overflows by ${layout.overflow}px`);
  }
  for (const [slug, frame] of Object.entries(CHITRA_FRAMES)) {
    const layout = chartPageLayout({
      kind: 'artwork',
      padding: `${frame.text.top}px ${frame.text.right}px ${frame.text.bottom}px ${frame.text.left}px`
    });
    assert.ok(layout.overflow <= 0, `${slug} overflows by ${layout.overflow}px`);
  }
});

test('Dasha body overrides participate in the frame-aware fit calculation', () => {
  const frame = LAYOUT_THEMES.t4?.frame;
  assert.ok(frame);
  assert.ok(chartPageLayout(frame, 410, 0).overflow <= 0);
});

test('artwork pages reuse the biodata scaling and decorative accessibility policy', () => {
  assert.equal(ARTWORK_OBJECT_FIT, 'fill');
  assert.deepEqual(DECORATIVE_ARTWORK_PROPS, { alt: '', 'aria-hidden': true, draggable: false });
});

test('the browser audit marks artwork policy and checks customer-route isolation', () => {
  const audit = readFileSync(new URL('../scripts/kundli-template-audit.ts', import.meta.url), 'utf8');
  const chartPage = readFileSync(new URL('../src/templates/kundli/chart-page.tsx', import.meta.url), 'utf8');
  const devotionalChrome = readFileSync(new URL('../src/templates/devotional-chrome.tsx', import.meta.url), 'utf8');
  assert.match(audit, /data-chart-artwork/);
  assert.match(audit, /artworkOverlapPolicy/);
  assert.match(audit, /detailWithinFrame:\s*!detail/);
  assert.match(audit, /customerRoute/);
  assert.match(chartPage, /data-chart-artwork/);
  assert.match(devotionalChrome, /data-chart-artwork/);
});

test('A4 padding parsing follows CSS shorthand', () => {
  assert.deepEqual(parsePagePadding('10px 20px 30px 40px'), { top: 10, right: 20, bottom: 30, left: 40 });
  assert.deepEqual(parsePagePadding('10px 20px'), { top: 10, right: 20, bottom: 10, left: 20 });
});
