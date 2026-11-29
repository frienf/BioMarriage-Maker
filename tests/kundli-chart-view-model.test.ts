import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_DETAILED } from '../src/lib/kundli/samples.ts';
import { CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import type { KundliChart } from '../src/lib/kundli/types.ts';

test('chart view model exposes the requested chart IDs and retains legacy D4', () => {
  assert.deepEqual(CHART_KINDS, [
    'd1', 'chandra', 'surya', 'd2', 'd3', 'd4', 'd7', 'd9', 'd10',
    'd12', 'd16', 'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60', 'dasha'
  ]);
});

test('chart view model keeps the stored D1 lagna', () => {
  const model = buildChartViewModel(SAMPLE_DETAILED, 'd1');
  assert.equal(model.status, 'available');
  assert.equal(model.referenceLagna, SAMPLE_DETAILED.chart.lagna);
  assert.deepEqual(model.grahas, SAMPLE_DETAILED.chart.grahas);
});

test('Chandra and Surya use their stored signs as reference lagnas', () => {
  const chandra = buildChartViewModel(SAMPLE_DETAILED, 'chandra');
  assert.equal(chandra.status, 'available');
  assert.equal(chandra.referenceLagna, SAMPLE_DETAILED.chart.grahas.moon.sign);
  assert.deepEqual(chandra.grahas, SAMPLE_DETAILED.chart.grahas);

  const surya = buildChartViewModel(SAMPLE_DETAILED, 'surya');
  assert.equal(surya.status, 'available');
  assert.equal(surya.referenceLagna, SAMPLE_DETAILED.chart.grahas.sun.sign);
  assert.deepEqual(surya.grahas, SAMPLE_DETAILED.chart.grahas);
});

test('future chart kinds are unavailable without their own validated data', () => {
  for (const kind of [
    'd2', 'd3', 'd4', 'd7', 'd9', 'd10', 'd12', 'd16', 'd20',
    'd24', 'd27', 'd30', 'd40', 'd45', 'd60', 'dasha'
  ] as const) {
    const model = buildChartViewModel(SAMPLE_DETAILED, kind);
    assert.equal(model.status, 'unavailable', kind);
    assert.equal(model.referenceLagna, null, kind);
    assert.equal(model.grahas, null, kind);
  }
});

test('computed charts dispatch supplied validated varga data', () => {
  const validated: KundliChart = {
    lagna: 8,
    lagnaDeg: 2.5,
    grahas: {
      ...SAMPLE_DETAILED.chart.grahas,
      sun: { sign: 3, deg: 7.25, retro: true }
    }
  };
  const computed = {
    ...SAMPLE_DETAILED,
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    chart: { ...SAMPLE_DETAILED.chart, lagnaDeg: 12 },
    report: {
      charts: { d9: validated },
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
      } as const,
      availability: { d9: { state: 'available' } } as const
    }
  };

  const model = buildChartViewModel(computed, 'd9');
  assert.equal(model.status, 'available');
  assert.equal(model.referenceLagna, 8);
  assert.deepEqual(model.grahas?.sun, validated.grahas.sun);
});

test('computed divisional charts are unavailable when validated data is absent', () => {
  const computed = {
    ...SAMPLE_DETAILED,
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    report: {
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
      } as const,
      availability: {}
    }
  };
  const model = buildChartViewModel(computed, 'd9');
  assert.equal(model.status, 'unavailable');
});

test('computed chart data is unavailable unless its validation status is available', () => {
  const computed = {
    ...SAMPLE_DETAILED,
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    report: {
      charts: { d9: structuredClone(SAMPLE_DETAILED.chart) },
      availability: { d9: { state: 'gated' as const, reason: 'UNSUPPORTED_FEATURE' } },
      provenance: {
        authority: 'inhouse-ts-astronomy-engine' as const,
        engineVersion: 'engine',
        ephemeris: { source: 'astronomy-engine' as const, version: '2.1.19' },
        settingsApplied: { ayanamsa: 'lahiri', nodeConvention: 'mean' },
        inputHash: 'a'.repeat(64),
        bundleId: 'bundle',
        correlationId: 'correlation',
        calculatedAt: '2026-11-29T00:00:00.000Z',
        singleAuthority: true as const
      }
    }
  };

  assert.equal(buildChartViewModel(computed, 'd9').status, 'unavailable');
});

test('computed root charts require validated D1 availability', () => {
  const computed = {
    ...SAMPLE_DETAILED,
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    report: {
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
      } as const,
      availability: {
        d1: { state: 'gated' as const, reason: 'UNSUPPORTED_FEATURE' as const }
      }
    }
  };

  assert.equal(buildChartViewModel(computed, 'd1').status, 'unavailable');
  assert.equal(buildChartViewModel(computed, 'chandra').status, 'unavailable');
  assert.equal(buildChartViewModel(computed, 'surya').status, 'unavailable');
});

test('computed charts reject user-supplied provenance', () => {
  const computed = {
    ...SAMPLE_DETAILED,
    mode: 'computed' as const,
    birth: {
      date: '1990-06-15',
      time: '12:00',
      zone: 'Asia/Kolkata',
      place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
    },
    report: {
      charts: { d9: structuredClone(SAMPLE_DETAILED.chart) },
      provenance: {
        authority: 'user-supplied' as const,
        engineVersion: 'engine',
        ephemeris: { source: 'other' as const, version: 'external' },
        settingsApplied: { ayanamsa: 'lahiri', nodeConvention: 'mean' },
        inputHash: 'a'.repeat(64),
        bundleId: 'bundle',
        correlationId: 'correlation',
        calculatedAt: '2026-11-29T00:00:00.000Z',
        singleAuthority: true as const
      },
      availability: { d9: { state: 'available' as const } }
    }
  };

  assert.equal(buildChartViewModel(computed, 'd9').status, 'unavailable');
});

test('a supplied development fixture is the only source for a future chart', () => {
  const fixture = { ...SAMPLE_DETAILED.chart, lagna: 8 };
  const model = buildChartViewModel(SAMPLE_DETAILED, 'd9', fixture);
  assert.equal(model.status, 'available');
  assert.equal(model.referenceLagna, fixture.lagna);
  assert.deepEqual(model.grahas, fixture.grahas);
});

test('a chart fixture does not make Dasha available', () => {
  const fixture = { ...SAMPLE_DETAILED.chart, lagna: 8 };
  const model = buildChartViewModel(SAMPLE_DETAILED, 'dasha', fixture);
  assert.equal(model.status, 'unavailable');
  assert.equal(model.referenceLagna, null);
  assert.equal(model.grahas, null);
});
