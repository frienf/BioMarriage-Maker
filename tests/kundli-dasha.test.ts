import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDashaTimelineModel } from '../src/lib/kundli/dasha.ts';
import { buildVimshottariPeriods, NAKSHATRA_SPAN } from '../src/lib/kundli/engine/ts/vimshottari.ts';
import { areDashaPeriodsValid, isValidDashaInstant } from '../src/lib/kundli/dasha-validation.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import type { DashaPeriod } from '../src/lib/kundli/types.ts';
import { getKundliLayoutManifest } from '../src/templates/kundli/layout-manifest.ts';
import { buildDashaRenderModel } from '../src/templates/kundli/dasha-render-model.ts';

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

test('Dasha periods reject out-of-order input before presentation sorting', () => {
  const model = buildDashaTimelineModel([periods[2], periods[0], periods[1]]);
  assert.equal(model.status, 'unavailable');
});

test('Dasha view model exposes only explicitly marked current periods', () => {
  const model = buildDashaTimelineModel([periods[1], periods[2], periods[0]]);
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

test('Dasha validation preserves full ISO instants', () => {
  assert.equal(areDashaPeriodsValid([{
    graha: 'venus',
    start: '2000-01-01T12:00:00.000Z',
    end: '2001-01-01T12:00:00.000Z',
    durationLabel: '1 year'
  }]), true);
});

test('Dasha validation rejects impossible ISO calendar dates', () => {
  assert.equal(isValidDashaInstant('2024-02-31T00:00:00.000Z'), false);
  assert.equal(areDashaPeriodsValid([{
    ...periods[0],
    start: '2024-02-31T00:00:00.000Z',
    end: '2025-02-28T00:00:00.000Z'
  }]), false);
});

test('Dasha validation rejects unknown grahas and blank duration labels', () => {
  assert.equal(areDashaPeriodsValid([{
    ...periods[0],
    graha: 'bogus' as DashaPeriod['graha']
  }]), false);
  assert.equal(areDashaPeriodsValid([{
    ...periods[0],
    durationLabel: ' '
  }]), false);
  assert.equal(areDashaPeriodsValid([{
    ...periods[0],
    subPeriod: {
      graha: 'bogus' as DashaPeriod['graha'],
      start: '2045-01-01',
      end: '2046-01-01',
      durationLabel: '1 year'
    }
  }]), false);
});

test('Vimshottari periods start from the Moon nakshatra and preserve nested bounds', () => {
  const periods = buildVimshottariPeriods({
    moonNakshatra: 0,
    degreeIntoNakshatra: 0,
    birthInstant: '2000-01-01T00:00:00.000Z',
    referenceInstant: '2000-02-01T00:00:00.000Z'
  });

  assert.deepEqual(periods.slice(0, 3).map((period) => period.graha), ['ketu', 'venus', 'sun']);
  assert.equal(periods[0].start, '2000-01-01T00:00:00.000Z');
  assert.equal(periods[0].end, '2007-01-01T00:00:00.000Z');
  assert.equal(periods[0].current, true);
  assert.equal(periods[0].subPeriod?.graha, 'ketu');
  assert.equal(periods[0].subPeriod?.current, true);
  assert.ok(periods[0].subPeriod!.start >= periods[0].start);
  assert.ok(periods[0].subPeriod!.end <= periods[0].end);
});

test('Vimshottari calculation refuses invalid Moon inputs', () => {
  assert.deepEqual(buildVimshottariPeriods({
    moonNakshatra: 27,
    degreeIntoNakshatra: 0,
    birthInstant: '2000-01-01T00:00:00.000Z'
  }), []);
});

test('Vimshottari preserves ordering at sub-day precision', () => {
  const periods = buildVimshottariPeriods({
    moonNakshatra: 0,
    degreeIntoNakshatra: NAKSHATRA_SPAN - 0.001,
    birthInstant: '2000-01-01T00:00:00.000Z'
  });
  assert.ok(periods.length > 0);
  assert.ok(periods[0].end > periods[0].start);
});

test('Dasha table headers are localized while retaining stable column schema', () => {
  const manifest = getKundliLayoutManifest('vimshottari-dasha');
  const source = buildDashaTimelineModel([periods[0]]);
  const headers = [kundliLabels('en'), kundliLabels('hi'), kundliLabels('mr')].map((labels) =>
    buildDashaRenderModel(source, manifest, labels).headers);
  assert.deepEqual(headers.map((items) => items.map(({ id }) => id)),
    [['period', 'start', 'end', 'duration'], ['period', 'start', 'end', 'duration'], ['period', 'start', 'end', 'duration']]);
  assert.deepEqual(headers.map((items) => items.map(({ label }) => label)),
    [['Graha', 'Dates', 'Dates', 'Duration'], ['ग्रह', 'दिनांक', 'दिनांक', 'अवधि'], ['ग्रह', 'दिनांक', 'दिनांक', 'अवधि']]);
});

test('Dasha manifest maps the exact reference and measured horizontal geometry', () => {
  const manifest = getKundliLayoutManifest('vimshottari-dasha');
  assert.equal(manifest.referenceFilename, 'image_a2252f5f.jpg');
  assert.equal(manifest.sourceHash, '57CE53E3479E0EFB1CC40B6B2ECD54E07D880A073671990173F4698800D251FA');
  assert.equal(manifest.dashaTimeline?.axis, 'horizontal');
  assert.deepEqual(manifest.dashaTimeline?.blocks.map(({ id }) => id), ['mercury', 'ketu', 'venus', 'sun', 'moon', 'mars', 'rahu']);
  assert.deepEqual(manifest.dashaTimeline?.tickPositions, [0, 0.12, 0.24, 0.47, 0.56, 0.70, 0.80, 1]);
  const bounds = manifest.dashaTimeline!.bounds!;
  assert.ok(bounds.measured);
  for (const tick of manifest.dashaTimeline!.tickPositions!) {
    assert.ok(tick >= 0 && tick <= 1);
    assert.ok(bounds.x + tick * bounds.width <= bounds.x + bounds.width);
  }
  assert.equal(kundliLabels('en').graha.mercury.abbr, 'Me');
  assert.equal(kundliLabels('hi').graha.mercury.abbr, 'बु');
  assert.deepEqual(manifest.tableColumns?.map(({ id }) => id), ['period', 'start', 'end', 'duration']);
  assert.deepEqual(manifest.tableColumns?.map(({ widthRatio }) => widthRatio), [0.39, 0.21, 0.21, 0.19]);
  assert.ok((manifest.dashaTimeline?.blocks ?? []).every(({ labelAnchor }) => labelAnchor?.measured));
  assert.ok(manifest.typography?.titleToBody && manifest.typography.labelToBody && manifest.typography.lineHeight);
  const tableBounds = manifest.dashaTimeline!.tableBounds!;
  assert.equal(tableBounds.measured, true);
  assert.ok(tableBounds.x >= 0 && tableBounds.y >= 0);
  assert.ok(tableBounds.x + tableBounds.width <= 1);
  assert.ok(tableBounds.y + tableBounds.height <= 1);
});

test('Dasha manifest bounds support clamped unequal duration widths', () => {
  const unequal: DashaPeriod[] = [
    { graha: 'venus', start: '2000-01-01', end: '2000-01-02', durationLabel: '1 day' },
    { graha: 'sun', start: '2000-01-02', end: '2000-02-01', durationLabel: '30 days' },
    { graha: 'moon', start: '2000-02-01', end: '2001-02-01', durationLabel: '1 year' }
  ];
  const render = buildDashaRenderModel(buildDashaTimelineModel(unequal),
    getKundliLayoutManifest('vimshottari-dasha'), kundliLabels('en'));
  assert.equal(render.status, 'available');
  assert.ok(render.blocks[0].width < render.blocks[1].width);
  assert.ok(Math.abs(render.blocks.at(-1)!.x + render.blocks.at(-1)!.width -
    (render.timeline.x + render.timeline.width)) < 0.001);
  assert.ok(render.table.height > 0 && render.table.x >= 0);
});

test('Dasha layout keeps zero and minimal durations finite and inside measured bounds', () => {
  const zero = [
    { ...periods[0], start: '2000-01-01', end: '2000-01-01' },
    { ...periods[1], start: '2000-01-01', end: '2000-01-01' }
  ];
  const render = buildDashaRenderModel({ ...buildDashaTimelineModel([periods[0]]), periods: zero },
    getKundliLayoutManifest('vimshottari-dasha'), kundliLabels('en'));
  assert.equal(render.status, 'available');
  assert.ok(render.blocks.every(({ x, y, width, height }) =>
    [x, y, width, height].every(Number.isFinite)));
  assert.equal(render.blocks[0].width, render.timeline.width / 2);
  assert.ok(render.blocks.at(-1)!.x + render.blocks.at(-1)!.width <=
    render.timeline.x + render.timeline.width + Number.EPSILON);
  assert.ok(render.table.y + render.table.height <= 1200);
});

test('Dasha typography line height is part of the emitted style contract', () => {
  const manifest = getKundliLayoutManifest('vimshottari-dasha');
  const render = buildDashaRenderModel(buildDashaTimelineModel([periods[0]]),
    manifest, kundliLabels('en'));
  assert.equal(render.lineHeight, manifest.typography!.lineHeight);
  const tableBounds = manifest.dashaTimeline!.tableBounds!;
  assert.ok(tableBounds.measured);
  assert.equal(render.table.height, tableBounds.height * manifest.viewBox.height);
  assert.notEqual(render.lineHeight, 1);
});
