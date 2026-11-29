import { test } from 'node:test';
import assert from 'node:assert/strict';
import { biodataSchema, emptyBiodata } from '../src/lib/biodata.ts';
import { kundliSchema } from '../src/lib/kundli/schema.ts';
import { checkKundli } from '../src/lib/kundli/validate.ts';
import { SAMPLE_DETAILED, SAMPLE_MANUAL, SAMPLE_STELLIUM } from '../src/lib/kundli/samples.ts';
import { CHART_FIXTURES, DASHA_FIXTURE } from '../src/lib/kundli/charts/fixtures.ts';
import { DIVISIONAL_CHART_KINDS } from '../src/lib/kundli/charts/types.ts';

const validDasha = {
  graha: 'venus' as const,
  start: '2018-04-12',
  end: '2038-04-12',
  durationLabel: '20 years'
};

test('accepts a manual chart', () => {
  assert.equal(kundliSchema.safeParse(SAMPLE_MANUAL).success, true);
});

test('accepts a manual chart with optional report data', () => {
  const manual = {
    ...structuredClone(SAMPLE_MANUAL),
    report: {
      charts: {
        d9: structuredClone(SAMPLE_MANUAL.chart)
      },
      dasha: [{
        graha: 'venus',
        start: '2018-04-12',
        end: '2038-04-12',
        durationLabel: '20 years',
        current: true,
        subPeriod: {
          graha: 'mercury',
          start: '2025-02-10',
          end: '2027-12-12',
          durationLabel: '2 years 10 months'
        }
      }]
    }
  };

  assert.equal(kundliSchema.safeParse(manual).success, true);
});

test('accepts computed report provenance and availability metadata', () => {
  const computed = {
    ...structuredClone(SAMPLE_MANUAL),
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    report: {
      settings: {
        ayanamsa: 'lahiri',
        houseSystem: 'whole-sign',
        nodeConvention: 'mean',
        topocentric: false,
        rulesetVersion: 'kundli-rules-1'
      },
      provenance: {
        authority: 'inhouse-ts-astronomy-engine',
        engineVersion: 'engine',
        ephemeris: { source: 'astronomy-engine', version: '2.1.19' },
        settingsApplied: { ayanamsa: 'lahiri', nodeConvention: 'mean' },
        inputHash: 'a'.repeat(64),
        bundleId: 'bundle',
        correlationId: 'correlation',
        calculatedAt: '2026-11-29T00:00:00.000Z',
        singleAuthority: true
      },
      availability: {
        d1: { state: 'available' },
        'moon-details': { state: 'gated', reason: 'UNSUPPORTED_FEATURE' }
      }
    }
  };

  assert.equal(kundliSchema.safeParse(computed).success, true);
});

test('rejects computed reports without provenance and availability metadata', () => {
  const computed = {
    ...structuredClone(SAMPLE_MANUAL),
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    report: { charts: { d9: structuredClone(SAMPLE_MANUAL.chart) } }
  };

  assert.equal(kundliSchema.safeParse(computed).success, false);
});

test('rejects user-supplied provenance on computed reports', () => {
  const computed = {
    ...structuredClone(SAMPLE_MANUAL),
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    report: {
      provenance: {
        authority: 'user-supplied' as const,
        engineVersion: 'external',
        ephemeris: { source: 'other' as const, version: 'external' },
        settingsApplied: { ayanamsa: 'lahiri', nodeConvention: 'mean' },
        inputHash: 'a'.repeat(64),
        bundleId: 'bundle',
        correlationId: 'correlation',
        calculatedAt: '2026-11-29T00:00:00.000Z',
        singleAuthority: true as const
      },
      availability: { d1: { state: 'available' as const } }
    }
  };

  assert.equal(kundliSchema.safeParse(computed).success, false);
});

test('rejects impossible, reversed, overlapping, and out-of-parent Dasha dates', () => {
  const cases = [
    { start: '2024-02-31', end: '2030-01-01' },
    { start: '2030-01-01', end: '2029-01-01' }
  ];
  for (const dates of cases) {
    const report = { dasha: [{ ...validDasha, ...dates }] };
    assert.equal(kundliSchema.safeParse({ ...structuredClone(SAMPLE_MANUAL), report }).success, false);
  }

  const overlapping = {
    dasha: [
      validDasha,
      { graha: 'sun' as const, start: '2037-01-01', end: '2044-01-01', durationLabel: '7 years' }
    ]
  };
  assert.equal(kundliSchema.safeParse({ ...structuredClone(SAMPLE_MANUAL), report: overlapping }).success, false);

  const outsideParent = {
    dasha: [{ ...validDasha, subPeriod: { graha: 'mercury' as const, start: '2017-01-01', end: '2020-01-01', durationLabel: '3 years' } }]
  };
  assert.equal(kundliSchema.safeParse({ ...structuredClone(SAMPLE_MANUAL), report: outsideParent }).success, false);
});

test('schema rejects ambiguous current Dasha markers at ingestion', () => {
  const multipleCurrent = {
    dasha: [
      { ...validDasha, current: true },
      { graha: 'sun' as const, start: '2038-04-12', end: '2044-04-12', durationLabel: '6 years', current: true }
    ]
  };
  assert.equal(kundliSchema.safeParse({ ...structuredClone(SAMPLE_MANUAL), report: multipleCurrent }).success, false);

  const currentChildOnInactiveParent = {
    dasha: [{
      ...validDasha,
      subPeriod: {
        graha: 'mercury' as const,
        start: '2025-02-10',
        end: '2027-12-12',
        durationLabel: '2 years 10 months',
        current: true
      }
    }]
  };
  assert.equal(kundliSchema.safeParse({ ...structuredClone(SAMPLE_MANUAL), report: currentChildOnInactiveParent }).success, false);
});

test('rejects malformed report charts', () => {
  const malformed = structuredClone(SAMPLE_MANUAL);
  malformed.report = {
    charts: {
      d9: {
        ...malformed.chart,
        lagna: 12
      }
    }
  };

  assert.equal(kundliSchema.safeParse(malformed).success, false);

  const unsupported = structuredClone(SAMPLE_MANUAL) as Record<string, unknown>;
  unsupported.report = { charts: { d1: structuredClone(SAMPLE_MANUAL.chart) } };
  assert.equal(kundliSchema.safeParse(unsupported).success, false);
});

test('report data does not make computed birth optional', () => {
  const computed = {
    ...structuredClone(SAMPLE_MANUAL),
    mode: 'computed' as const,
    report: { charts: { d9: structuredClone(SAMPLE_MANUAL.chart) } }
  };
  delete computed.birth;

  assert.equal(kundliSchema.safeParse(computed).success, false);
});

test('visual fixtures cover report charts and are marked as fixtures', () => {
  assert.deepEqual(Object.keys(CHART_FIXTURES), DIVISIONAL_CHART_KINDS);
  for (const fixture of Object.values(CHART_FIXTURES)) {
    assert.equal(fixture.status, 'fixture');
    assert.equal(Object.keys(fixture.chart.grahas).length, 9);
  }
  assert.equal(DASHA_FIXTURE.status, 'fixture');
  assert.equal(DASHA_FIXTURE.dasha[0].graha, 'venus');
});

test('visual fixtures preserve the documented divisional placements', () => {
  const expected = {
    d2: [4, 5, 5, 4, 4, 5, 5, 5, 4, 4],
    d3: [7, 8, 3, 5, 8, 0, 11, 1, 1, 7],
    d4: [6, 7, 4, 5, 10, 3, 0, 3, 1, 7],
    d7: [0, 6, 6, 11, 8, 2, 3, 6, 8, 2],
    d9: [6, 9, 11, 8, 10, 3, 1, 5, 2, 8],
    d10: [9, 0, 2, 7, 1, 6, 11, 10, 5, 11]
  } as const;
  const grahas = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as const;

  for (const [kind, [lagna, ...signs]] of Object.entries(expected)) {
    const fixture = CHART_FIXTURES[kind as keyof typeof expected].chart;
    assert.equal(fixture.lagna, lagna, kind);
    for (const [index, graha] of grahas.entries()) {
      assert.equal(fixture.grahas[graha].sign, signs[index], `${kind}.${graha}`);
    }
  }
});

test('fixture snapshots cannot be mutated across reads', () => {
  const original = CHART_FIXTURES.d2.chart.grahas.sun.sign;
  assert.equal(Object.isFrozen(CHART_FIXTURES.d2), true);
  assert.equal(Object.isFrozen(CHART_FIXTURES.d2.chart), true);
  assert.equal(Object.isFrozen(CHART_FIXTURES.d2.chart.grahas.sun), true);

  try {
    CHART_FIXTURES.d2.chart.grahas.sun.sign = 99;
  } catch {
    // Frozen fixtures may reject mutation in strict mode.
  }

  assert.equal(CHART_FIXTURES.d2.chart.grahas.sun.sign, original);
});

test('Dasha fixture preserves the documented periods and current sub-period', () => {
  assert.deepEqual(
    DASHA_FIXTURE.dasha.map(({ graha, start, end }) => ({ graha, start, end })),
    [
      { graha: 'venus', start: '2018-04-12', end: '2038-04-12' },
      { graha: 'sun', start: '2038-04-12', end: '2044-04-12' },
      { graha: 'moon', start: '2044-04-12', end: '2054-04-12' },
      { graha: 'mars', start: '2054-04-12', end: '2061-04-12' },
      { graha: 'rahu', start: '2061-04-12', end: '2079-04-12' }
    ]
  );
  assert.deepEqual(DASHA_FIXTURE.dasha[0].subPeriod, {
    graha: 'mercury',
    start: '2025-02-10',
    end: '2027-12-12',
    durationLabel: '2 years 10 months',
    current: true
  });
});

test('rejects a graha sign outside 0 through 11', () => {
  const tooHigh = structuredClone(SAMPLE_MANUAL);
  tooHigh.chart.grahas.sun.sign = 12;
  assert.equal(kundliSchema.safeParse(tooHigh).success, false);

  const negative = structuredClone(SAMPLE_MANUAL);
  negative.chart.grahas.sun.sign = -1;
  assert.equal(kundliSchema.safeParse(negative).success, false);
});

test('rejects degrees outside the sign and accepts the endpoints', () => {
  const tooHigh = structuredClone(SAMPLE_MANUAL);
  tooHigh.chart.grahas.sun.deg = 30;
  assert.equal(kundliSchema.safeParse(tooHigh).success, false);

  const negative = structuredClone(SAMPLE_MANUAL);
  negative.chart.grahas.sun.deg = -0.1;
  assert.equal(kundliSchema.safeParse(negative).success, false);

  const zero = structuredClone(SAMPLE_MANUAL);
  zero.chart.grahas.sun.deg = 0;
  assert.equal(kundliSchema.safeParse(zero).success, true);

  const belowThirty = structuredClone(SAMPLE_MANUAL);
  belowThirty.chart.grahas.sun.deg = 29.999;
  assert.equal(kundliSchema.safeParse(belowThirty).success, true);
});

test('rejects an invalid nakshatra or pada', () => {
  const nakshatra = structuredClone(SAMPLE_MANUAL);
  nakshatra.chart.grahas.sun.nakshatra = 27;
  assert.equal(kundliSchema.safeParse(nakshatra).success, false);

  const pada = structuredClone(SAMPLE_MANUAL);
  Object.assign(pada.chart.grahas.sun, { pada: 5 });
  assert.equal(kundliSchema.safeParse(pada).success, false);
});

test('limits a place name to 60 characters', () => {
  const accepted = structuredClone(SAMPLE_MANUAL);
  accepted.birth = {
    date: '1990-06-15',
    time: '12:00',
    zone: 'Asia/Kolkata',
    place: { name: 'A'.repeat(60), lat: 18.52, lon: 73.86 }
  };
  assert.equal(kundliSchema.safeParse(accepted).success, true);

  const rejected = structuredClone(accepted);
  rejected.birth!.place.name = 'A'.repeat(61);
  assert.equal(kundliSchema.safeParse(rejected).success, false);
});

test('requires birth only for computed charts', () => {
  const manual = structuredClone(SAMPLE_MANUAL);
  delete manual.birth;
  assert.equal(kundliSchema.safeParse(manual).success, true);

  const computed = structuredClone(SAMPLE_MANUAL);
  computed.mode = 'computed';
  delete computed.birth;
  assert.equal(kundliSchema.safeParse(computed).success, false);
});

test('checkKundli flags Ketu that is not opposite Rahu', () => {
  const changed = structuredClone(SAMPLE_MANUAL);
  changed.chart.grahas.ketu.sign = 0;
  const issues = checkKundli(changed);
  assert.deepEqual(issues.map((issue) => issue.field), ['chart.grahas.ketu']);
});

test('checkKundli passes the three samples', () => {
  assert.deepEqual(checkKundli(SAMPLE_MANUAL), []);
  assert.deepEqual(checkKundli(SAMPLE_DETAILED), []);
  assert.deepEqual(checkKundli(SAMPLE_STELLIUM), []);
});

test('the stellium sample keeps its specified Leo placement', () => {
  for (const graha of ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus'] as const) {
    assert.equal(SAMPLE_STELLIUM.chart.grahas[graha].sign, 4, graha);
  }
  assert.equal(SAMPLE_STELLIUM.chart.grahas.saturn.sign, 0);
  assert.equal(SAMPLE_STELLIUM.chart.grahas.rahu.sign, 7);
  assert.equal(SAMPLE_STELLIUM.chart.grahas.ketu.sign, 1);
  assert.equal(SAMPLE_STELLIUM.chart.lagna, 0);
});

test('older biodata without a kundli still parses unchanged', () => {
  const result = biodataSchema.parse({
    ...emptyBiodata('kumkum', 'en'),
    fullName: 'Older Draft',
    dob: '1990-06-15',
    phone: '+91 98000 00010'
  });
  assert.equal('kundli' in result, false);
});

test('biodata carrying a detailed kundli round-trips unchanged', () => {
  const result = biodataSchema.parse({
    ...emptyBiodata('kumkum', 'en'),
    fullName: 'Test Person',
    dob: '1990-06-15',
    phone: '+91 98000 00010',
    kundli: SAMPLE_DETAILED
  });
  assert.deepEqual(result.kundli, SAMPLE_DETAILED);
});
