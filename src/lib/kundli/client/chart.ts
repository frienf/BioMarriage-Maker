import type { ChartResult } from '../engine/contract.ts';
import { GRAHAS, type BirthInput, type ChartStyle, type Kundli, type KundliFlag } from '../types.ts';
import { localToUtc } from '../engine/ts/tz.ts';
import { buildVimshottariPeriods, NAKSHATRA_SPAN } from '../engine/ts/vimshottari.ts';

export function toComputedKundli(
  bundle: ChartResult,
  birth: BirthInput,
  style: ChartStyle
): Kundli {
  const ambiguous = bundle.flags.includes('graha-sign-ambiguous');
  const grahas = Object.fromEntries(
    GRAHAS.map((graha) => {
      const placement = bundle.d1.grahas[graha];
      return [graha, {
        sign: placement.sign,
        ...(placement.degInSign === undefined ? {} : { deg: placement.degInSign }),
        ...(placement.nakshatra === undefined ? {} : { nakshatra: placement.nakshatra }),
        ...(placement.pada === undefined ? {} : { pada: placement.pada }),
        ...(placement.retrograde === undefined || placement.retrograde === null ? {} : { retro: placement.retrograde }),
        ...(ambiguous ? { ambiguous: true as const } : {})
      }];
    })
  ) as Kundli['chart']['grahas'];
  const charts = bundle.divisional === undefined ? undefined : Object.fromEntries(
    Object.entries(bundle.divisional).map(([kind, chart]) => [kind, {
      lagna: chart.lagna.sign,
      ...(chart.lagna.degInSign === undefined ? {} : { lagnaDeg: chart.lagna.degInSign }),
      grahas: Object.fromEntries(
        GRAHAS.map((graha) => {
          const placement = chart.grahas[graha];
          return [graha, {
            sign: placement.sign,
            ...(placement.degInSign === undefined ? {} : { deg: placement.degInSign }),
            ...(placement.retrograde === undefined || placement.retrograde === null ? {} : { retro: placement.retrograde }),
            ...(placement.nakshatra === undefined ? {} : { nakshatra: placement.nakshatra }),
            ...(placement.pada === undefined ? {} : { pada: placement.pada }),
            ...(ambiguous ? { ambiguous: true as const } : {})
          }];
        })
      ) as Kundli['chart']['grahas']
    }])
  ) as NonNullable<Kundli['report']>['charts'];
  const moon = bundle.d1.grahas.moon;
  const dasha = bundle.availability.dasha?.state === 'available' &&
    birth.time !== null && moon.degInSign !== undefined && moon.nakshatra !== undefined
    ? (() => {
      try {
        const utcInstant = localToUtc(birth.date, birth.time, birth.zone).utcInstant;
        const moonLongitude = moon.sign * 30 + moon.degInSign;
        const degreeIntoNakshatra = moonLongitude - moon.nakshatra * NAKSHATRA_SPAN;
        return buildVimshottariPeriods({
          moonNakshatra: moon.nakshatra,
          degreeIntoNakshatra,
          birthInstant: utcInstant
        });
      } catch {
        return [];
      }
    })()
    : [];

  return {
    mode: 'computed',
    birth,
    style,
    chart: {
      lagna: bundle.d1.lagna?.sign ?? null,
      ...(bundle.d1.lagna?.degInSign === undefined ? {} : { lagnaDeg: bundle.d1.lagna.degInSign }),
      grahas
    },
    report: {
      settings: bundle.settings,
      provenance: bundle.provenance,
      availability: bundle.availability,
      ...(charts ? { charts } : {}),
      ...(dasha.length ? { dasha } : {})
    },
    meta: {
      engine: bundle.provenance.engineVersion,
      ayanamsa: 'lahiri',
      houses: 'whole-sign',
      node: 'mean'
    },
    flags: bundle.flags as KundliFlag[]
  };
}
