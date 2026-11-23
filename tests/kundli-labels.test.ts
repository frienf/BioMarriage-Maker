import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOC_LOCALES } from '../src/lib/biodata.ts';
import { unsupportedGlyphs } from '../src/lib/glyphs.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { chartAriaLabel } from '../src/lib/kundli/chart-accessibility.ts';
import { SAMPLE_DETAILED } from '../src/lib/kundli/samples.ts';
import { readFileSync } from 'node:fs';

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

test('every locale has all grahas, signs and nakshatras', () => {
  for (const locale of DOC_LOCALES) {
    const labels = kundliLabels(locale);
    assert.equal(Object.keys(labels.graha).length, 9);
    assert.equal(labels.sign.length, 12);
    assert.equal(labels.nakshatra.length, 27);
    assert.ok(strings(labels).every((label) => label.trim() !== ''));
  }
});

test('all printed Kundali labels use supported glyphs', () => {
  for (const locale of DOC_LOCALES) {
    const unsupported = strings(kundliLabels(locale)).flatMap(unsupportedGlyphs);
    assert.deepEqual([...new Set(unsupported)], []);
  }
});

test('Marathi and Hindi use their distinct Libra labels', () => {
  assert.equal(kundliLabels('mr').sign[6], 'तूळ');
  assert.equal(kundliLabels('hi').sign[6], 'तुला');
});

test('abbreviations are unique and at most four code points', () => {
  for (const locale of DOC_LOCALES) {
    const abbreviations = Object.values(kundliLabels(locale).graha).map(({ abbr }) => abbr);
    assert.equal(new Set(abbreviations).size, abbreviations.length);
    assert.ok(abbreviations.every((abbr) => [...abbr].length <= 4));
  }
});

test('English uses the specified graha abbreviations', () => {
  const labels = kundliLabels('en');
  assert.deepEqual(
    Object.values(labels.graha).map(({ abbr }) => abbr),
    ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke']
  );
});

test('chart and Dasha unavailable labels are localized distinctly', () => {
  assert.deepEqual(
    ['en', 'hi', 'mr'].map((locale) => {
      const { ui } = kundliLabels(locale as 'en' | 'hi' | 'mr');
      return [ui.chartUnavailable, ui.unavailable];
    }),
    [
      ['This chart is not calculated yet.', 'Dasha data is unavailable.'],
      ['यह कुंडली अभी गणना नहीं की गई है।', 'दशा डेटा उपलब्ध नहीं है।'],
      ['ही कुंडली अजून मोजली गेलेली नाही.', 'दशा डेटा उपलब्ध नाही.']
    ]
  );
});

test('all chart titles and the divisional pill are localized', () => {
  assert.deepEqual(
    [kundliLabels('en'), kundliLabels('hi'), kundliLabels('mr')].map(({ ui }) => [
      CHART_KINDS.map((kind) => ui.chartTitles[kind]),
      ui.divisionalPill
    ]),
    [
      [['Kundali', 'Chandra Kundali', 'Surya Kundali', 'D2 Hora', 'D3 Drekkana', 'D4 Chaturthamsha', 'D7 Saptamsha', 'D9 Navamsha', 'D10 Dashamsha', 'Vimshottari Dasha'], 'Divisional chart'],
      [['कुंडली', 'चंद्र कुंडली', 'सूर्य कुंडली', 'D2 होरा', 'D3 द्रेष्काण', 'D4 चतुर्थांश', 'D7 सप्तमांश', 'D9 नवांश', 'D10 दशांश', 'विंशोत्तरी दशा'], 'विभाजित कुंडली'],
      [['कुंडली', 'चंद्र कुंडली', 'सूर्य कुंडली', 'D2 होरा', 'D3 द्रेष्काण', 'D4 चतुर्थांश', 'D7 सप्तमांश', 'D9 नवांश', 'D10 दशांश', 'विंशोत्तरी दशा'], 'विभाजित कुंडली']
    ]
  );
});

test('chart summaries use localized titles and unavailable copy', () => {
  const north = readFileSync(new URL('../src/templates/kundli/north-chart.tsx', import.meta.url), 'utf8');
  const south = readFileSync(new URL('../src/templates/kundli/south-chart.tsx', import.meta.url), 'utf8');
  const accessibility = readFileSync(new URL('../src/lib/kundli/chart-accessibility.ts', import.meta.url), 'utf8');
  const table = readFileSync(new URL('../src/templates/kundli/planet-table.tsx', import.meta.url), 'utf8');
  const dasha = readFileSync(new URL('../src/templates/kundli/dasha-timeline.tsx', import.meta.url), 'utf8');
  assert.match(accessibility, /chartTitles\[model\.kind\]/);
  assert.match(south, /chartAriaLabel\(model, labels\)/);
  assert.match(table, /chartTitles\[model\.kind\]/);
  assert.match(dasha, /role="group"/);
  assert.match(dasha, /aria-label=\{summary\}/);
  assert.doesNotMatch(north, /: unavailable/);
});

test('missing-Lagna chart summaries use localized no-Lagna copy in every locale', () => {
  for (const locale of DOC_LOCALES) {
    const labels = kundliLabels(locale);
    const summary = chartAriaLabel(
      {
        kind: 'd1',
        status: 'available',
        referenceLagna: null,
        grahas: SAMPLE_DETAILED.chart.grahas
      },
      labels
    );

    assert.match(summary, new RegExp(labels.ui.noLagnaNote));
    assert.doesNotMatch(summary, new RegExp(labels.ui.unavailable));
  }
});
