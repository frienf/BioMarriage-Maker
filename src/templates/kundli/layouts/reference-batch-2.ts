import { CHANDRA_LAYOUT } from './chandra.ts';
import { SURYA_LAYOUT } from './surya.ts';
import { D2_LAYOUT } from './d2.ts';
import { D3_LAYOUT } from './d3.ts';
import { D7_LAYOUT } from './d7.ts';
import { D10_LAYOUT } from './d10.ts';
import { D12_LAYOUT } from './d12.ts';
import { D16_LAYOUT } from './d16.ts';
import { D20_LAYOUT } from './d20.ts';
import { D24_LAYOUT } from './d24.ts';
import { D27_LAYOUT } from './d27.ts';
import { D30_LAYOUT } from './d30.ts';
import { D40_LAYOUT } from './d40.ts';
import { D45_LAYOUT } from './d45.ts';
import { D60_LAYOUT } from './d60.ts';

export const BATCH_2_LAYOUTS = {
  chandra: CHANDRA_LAYOUT,
  surya: SURYA_LAYOUT,
  d2: D2_LAYOUT,
  d3: D3_LAYOUT,
  d7: D7_LAYOUT,
  d10: D10_LAYOUT,
  d12: D12_LAYOUT,
  d16: D16_LAYOUT,
  d20: D20_LAYOUT,
  d24: D24_LAYOUT,
  d27: D27_LAYOUT,
  d30: D30_LAYOUT,
  d40: D40_LAYOUT,
  d45: D45_LAYOUT,
  d60: D60_LAYOUT
} as const;
