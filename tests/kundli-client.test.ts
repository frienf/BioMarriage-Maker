import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchPlaces, type KundliPlace } from '../src/lib/kundli/client/places.ts';
import { toComputedKundli } from '../src/lib/kundli/client/chart.ts';
import { calculateKundli } from '../src/lib/kundli/client/calculate.ts';
import type { ChartResult, VedicBundle } from '../src/lib/kundli/engine/contract.ts';
import { GRAHAS } from '../src/lib/kundli/types.ts';
import { readFileSync } from 'node:fs';

const places: KundliPlace[] = [
  { id: 'delhi', name: 'New Delhi', lat: 28.6139, lon: 77.209, zone: 'Asia/Kolkata' },
  { id: 'mumbai', name: 'Mumbai', lat: 19.076, lon: 72.8777, zone: 'Asia/Kolkata' },
  { id: 'pune', name: 'Pune', lat: 18.5204, lon: 73.8567, zone: 'Asia/Kolkata' }
];

test('place search ranks prefix matches and caps the local result list', () => {
  assert.deepEqual(
    searchPlaces(places, 'mum').map((place) => place.id),
    ['mumbai']
  );
  assert.deepEqual(
    searchPlaces(places, '').map((place) => place.id),
    ['delhi', 'mumbai', 'pune']
  );
});

function resultBundle(bundle: VedicBundle): ChartResult {
  return {
    ...bundle,
    dasha: bundle.dasha ?? [{
      graha: 'sun',
      start: '2020-01-01',
      end: '2026-01-01',
      durationLabel: '6 years'
    }],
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
    availability: { dasha: { state: 'available' } }
  };
}

test('engine bundle conversion preserves computed birth, flags and placements', () => {
  const grahas = Object.fromEntries(
    ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']
      .map((graha, index) => [graha, {
        sign: index,
        house: index + 1,
        degInSign: index + 0.5,
        nakshatra: graha === 'moon' ? 2 : index,
        pada: 1 as const
      }])
  ) as VedicBundle['d1']['grahas'];
  const bundle: VedicBundle = {
    schema: 'kundli.chart.v1',
    settings: {
      ayanamsa: 'lahiri',
      houseSystem: 'whole-sign',
      nodeConvention: 'mean',
      topocentric: false,
      rulesetVersion: 'kundli-rules-1'
    },
    d1: { lagna: { sign: 4, degInSign: 12.5 }, grahas },
    flags: ['pre-1955-local-clock-note']
  };

  const result = toComputedKundli(resultBundle(bundle), {
    date: '1943-06-15',
    time: '12:00',
    zone: 'Asia/Kolkata',
    place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
  }, 'south');

  assert.equal(result.mode, 'computed');
  assert.equal(result.style, 'south');
  assert.equal(result.birth?.place.name, 'Mumbai');
  assert.equal(result.chart.lagna, 4);
  assert.equal(result.chart.grahas.moon.deg, 1.5);
  assert.equal(result.meta.engine, 'engine');
  assert.deepEqual(result.report?.settings, bundle.settings);
  assert.deepEqual(result.flags, ['pre-1955-local-clock-note']);
  assert.deepEqual(result.report?.provenance, resultBundle(bundle).provenance);
  assert.deepEqual(result.report?.availability, resultBundle(bundle).availability);
  assert.equal(result.report?.dasha?.[0].graha, 'sun');
});

test('engine bundle conversion dispatches validated divisional charts without inventing fields', () => {
  const grahas = Object.fromEntries(
    ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu']
      .map((graha, index) => [graha, { sign: index, house: index + 1, degInSign: index + 0.5 }])
  ) as VedicBundle['d1']['grahas'];
  const divisionalGrahas = Object.fromEntries(
    Object.keys(grahas).map((graha, index) => [graha, {
      sign: (index + 3) % 12,
      house: index + 1,
      ...(index === 0 ? {
        degInSign: 7.25,
        retrograde: true,
        nakshatra: 12,
        pada: 3 as const
      } : {})
    }])
  ) as VedicBundle['d1']['grahas'];
  const result = toComputedKundli(resultBundle({
    schema: 'kundli.chart.v1',
    settings: {
      ayanamsa: 'lahiri', houseSystem: 'whole-sign', nodeConvention: 'mean',
      topocentric: false, rulesetVersion: 'kundli-rules-1'
    },
    d1: { lagna: { sign: 4, degInSign: 12.5 }, grahas },
    flags: ['graha-sign-ambiguous'],
    divisional: {
      d9: {
        lagna: { sign: 8, degInSign: 2.5 },
        grahas: divisionalGrahas
      }
    }
  }), {
    date: '1990-06-15',
    time: '12:00',
    zone: 'Asia/Kolkata',
    place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
  }, 'north');

  assert.deepEqual(result.report?.charts?.d9?.lagna, 8);
  assert.equal(result.report?.charts?.d9?.lagnaDeg, 2.5);
  assert.deepEqual(result.report?.charts?.d9?.grahas.sun, {
    sign: 3, deg: 7.25, retro: true, nakshatra: 12, pada: 3, ambiguous: true
  });
  assert.equal(result.report?.charts?.d9?.grahas.moon.ambiguous, true);
  assert.equal(result.report?.charts?.d9?.grahas.moon.deg, undefined);
  assert.equal(result.report?.charts?.d9?.grahas.moon.retro, undefined);
  assert.equal(result.report?.charts?.d9?.grahas.moon.nakshatra, undefined);
  assert.equal(result.report?.charts?.d9?.grahas.moon.pada, undefined);
});

test('gated Dasha availability does not synthesize report Dasha', () => {
  const bundle = resultBundle({
    schema: 'kundli.chart.v1',
    settings: {
      ayanamsa: 'lahiri', houseSystem: 'whole-sign', nodeConvention: 'mean',
      topocentric: false, rulesetVersion: 'kundli-rules-1'
    },
    d1: {
      lagna: null,
      grahas: {
        ...Object.fromEntries(GRAHAS.map((graha) => [graha, {
          sign: 0, house: 1, degInSign: 1, nakshatra: 0, pada: 1 as const
        }]))
      } as VedicBundle['d1']['grahas']
    },
    flags: []
  });
  bundle.availability.dasha = { state: 'gated' };
  const result = toComputedKundli(bundle, {
    date: '1990-06-15', time: '12:00', zone: 'Asia/Kolkata',
    place: { name: 'Mumbai', lat: 19.076, lon: 72.8777 }
  }, 'north');

  assert.equal(result.report?.dasha, undefined);
});

test('editor uses the server calculation boundary instead of the browser engine', () => {
  const source = readFileSync(new URL('../src/components/editor/kundli-calculate.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /loadPlanAEngine|engine\.calculate/);
  assert.match(source, /calculateKundli/);
  assert.match(source, /want: \['d1'\]/);
});

test('client calculation returns only an orchestrated result', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_input, init) => {
    assert.equal(init?.method, 'POST');
    const body = JSON.parse(String(init?.body));
    assert.equal(body.settings.ayanamsa, 'lahiri');
    return new Response(JSON.stringify({ ok: true, value: resultBundle({
      schema: 'kundli.chart.v1',
      settings: body.settings,
      d1: { lagna: null, grahas: {} as VedicBundle['d1']['grahas'] },
      flags: []
    }) }), { status: 200 });
  };
  try {
    const result = await calculateKundli({
      birth: {} as never,
      settings: {
        ayanamsa: 'lahiri',
        houseSystem: 'whole-sign',
        nodeConvention: 'mean',
        topocentric: false,
        rulesetVersion: 'kundli-rules-1'
      },
      want: ['d1']
    });
    assert.equal(result.provenance.singleAuthority, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
