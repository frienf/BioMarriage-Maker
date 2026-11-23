import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOC_LOCALES } from '../src/lib/biodata.ts';
import { unsupportedGlyphs } from '../src/lib/glyphs.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';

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
