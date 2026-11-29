import type { GrahaPos, Kundli } from './types.ts';

const pos = (sign: number, deg?: number, nakshatra?: number, pada?: 1 | 2 | 3 | 4, retro?: boolean): GrahaPos => ({
  sign,
  ...(deg === undefined ? {} : { deg }),
  ...(nakshatra === undefined ? {} : { nakshatra }),
  ...(pada === undefined ? {} : { pada }),
  ...(retro ? { retro: true } : {})
});

const meta = { engine: 'manual', ayanamsa: 'lahiri' as const, houses: 'whole-sign' as const, node: 'mean' as const };

export const SAMPLE_MANUAL: Kundli = {
  mode: 'manual',
  style: 'north',
  chart: {
    lagna: 0,
    grahas: {
      sun: pos(0),
      moon: pos(3),
      mars: pos(4),
      mercury: pos(5),
      jupiter: pos(6),
      venus: pos(7),
      saturn: pos(8),
      rahu: pos(9),
      ketu: pos(3)
    }
  },
  meta
};

export const SAMPLE_DETAILED: Kundli = {
  mode: 'manual',
  style: 'north',
  chart: {
    lagna: 0,
    grahas: {
      sun: pos(0, 10, 0, 4),
      moon: pos(3, 20, 8, 2),
      mars: pos(4, 5, 9, 2, true),
      mercury: pos(5, 12, 12, 1),
      jupiter: pos(6, 25, 15, 2),
      venus: pos(7, 8, 16, 2),
      saturn: pos(8, 18, 19, 2, true),
      rahu: pos(9, 2, 20, 2),
      ketu: pos(3, 2, 6, 4)
    }
  },
  meta
};

export const SAMPLE_STELLIUM: Kundli = {
  mode: 'manual',
  style: 'north',
  chart: {
    lagna: 0,
    grahas: {
      sun: pos(4),
      moon: pos(4),
      mars: pos(4),
      mercury: pos(4),
      jupiter: pos(4),
      venus: pos(4),
      saturn: pos(0),
      rahu: pos(7),
      ketu: pos(1)
    }
  },
  meta
};
