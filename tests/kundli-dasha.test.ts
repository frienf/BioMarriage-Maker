import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDashaTimelineModel } from '../src/lib/kundli/dasha.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import type { DashaPeriod } from '../src/lib/kundli/types.ts';

const periods: DashaPeriod[] = [
  { graha: 'moon', start: '2044-04-12', end: '2054-04-12', durationLabel: '10 years' },
  {
    graha: 'venus',
    start: '2018-04-12',
    end: '2038-04-12',
    durationLabel: '20 years',
    current: true,
    subPeriod: {
      graha: 'mercury',
      start: '2025-02-10',
      end: '2027-12-12',
      durationLabel: '2 years 10 months',
      current: true
    }
  },
  { graha: 'sun', start: '2038-04-12', end: '2044-04-12', durationLabel: '6 years' }
];

test('Dasha periods are ordered by validated start labels', () => {
  const model = buildDashaTimelineModel([periods[2], periods[0], periods[1]]);
  assert.deepEqual(model.periods.map((period) => period.graha), ['venus', 'sun', 'moon']);
});

test('Dasha view model exposes only explicitly marked current periods', () => {
  const model = buildDashaTimelineModel(periods);
  assert.equal(model.status, 'available');
  assert.equal(model.currentPeriod?.graha, 'venus');
  assert.equal(model.currentSubPeriod?.graha, 'mercury');
  assert.equal(buildDashaTimelineModel([{ ...periods[0] }]).currentPeriod, null);
});

test('Dasha view model rejects malformed dates, ranges, overlaps, and child bounds', () => {
  const cases: DashaPeriod[][] = [
    [{ ...periods[0], start: '2024-02-31' }],
    [{ ...periods[0], start: '2038-04-12', end: '2018-04-12' }],
    [
      periods[1],
      { ...periods[2], start: '2037-01-01' }
    ],
    [{
      ...periods[1],
      subPeriod: { ...periods[1].subPeriod!, start: '2017-01-01' }
    }]
  ];

  for (const candidate of cases) {
    assert.equal(buildDashaTimelineModel(candidate).status, 'unavailable');
  }
});

test('Dasha view model rejects ambiguous current markers', () => {
  assert.equal(
    buildDashaTimelineModel([periods[1], { ...periods[2], current: true }]).status,
    'unavailable'
  );
});

test('missing Dasha data is unavailable rather than fabricated', () => {
  assert.deepEqual(buildDashaTimelineModel(undefined), { status: 'unavailable', periods: [], currentPeriod: null, currentSubPeriod: null });
  assert.deepEqual(buildDashaTimelineModel([]), { status: 'unavailable', periods: [], currentPeriod: null, currentSubPeriod: null });
});

test('Dasha labels are localized for English, Hindi, and Marathi', () => {
  assert.deepEqual(
    [kundliLabels('en'), kundliLabels('hi'), kundliLabels('mr')].map(({ ui }) => [
      ui.dashaTitle, ui.currentPeriod, ui.subPeriod, ui.dashaMethod, ui.unavailable, ui.fixture
    ]),
    [
      ['Vimshottari Dasha', 'Current period', 'Sub-period', 'Method: Vimshottari Dasha', 'Dasha data is unavailable.', 'Development fixture'],
      ['विंशोत्तरी दशा', 'वर्तमान अवधि', 'उप-अवधि', 'विधि: विंशोत्तरी दशा', 'दशा डेटा उपलब्ध नहीं है।', 'विकास फिक्स्चर'],
      ['विंशोत्तरी दशा', 'सध्याचा कालखंड', 'उप-कालखंड', 'पद्धत: विंशोत्तरी दशा', 'दशा डेटा उपलब्ध नाही.', 'विकास फिक्स्चर']
    ]
  );
});

test('Dasha timeline has current marker, table, and narrow-screen stacking hooks', () => {
  const source = readFileSync(new URL('../src/templates/kundli/dasha-timeline.tsx', import.meta.url), 'utf8');
  assert.match(source, /data-current-pattern/);
  assert.match(source, /data-current-sub-period/);
  assert.match(source, /data-dasha-period-table/);
  assert.match(source, /@media\(max-width:640px\)/);
  assert.doesNotMatch(source, /aria-hidden="true"[^>]*>Sub-period/);
  assert.match(source, /data-dasha-table-caption/);
});
