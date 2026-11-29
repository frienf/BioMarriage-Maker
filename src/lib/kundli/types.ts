import type { DivisionalChartKind } from './charts/types.ts';
import type { CalculationSettings, DashaMetadata, Provenance } from './engine/contract.ts';

export const GRAHAS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as const;
export type Graha = (typeof GRAHAS)[number];

export type ChartStyle = 'north' | 'south';

export type Place = {
  name: string;
  lat: number;
  lon: number;
};

export type BirthInput = {
  date: string;
  time: string | null;
  zone: string;
  place: Place;
};

export type GrahaPos = {
  sign: number;
  deg?: number;
  retro?: boolean;
  nakshatra?: number;
  pada?: 1 | 2 | 3 | 4;
  ambiguous?: true;
};

export type KundliChart = {
  lagna: number | null;
  lagnaDeg?: number;
  grahas: Record<Graha, GrahaPos>;
};

export type KundliMeta = {
  engine: string;
  ayanamsa: 'lahiri';
  houses: 'whole-sign';
  node: 'mean';
};

export type KundliFlag =
  | 'time-unknown'
  | 'time-approximate'
  | 'lagna-sensitive'
  | 'moon-boundary'
  | 'graha-sign-ambiguous'
  | 'pre-1955-local-clock-note';

export type DashaSubPeriod = {
  graha: Graha;
  start: string;
  end: string;
  durationLabel: string;
  current?: boolean;
};

export type DashaPeriod = {
  graha: Graha;
  start: string;
  end: string;
  durationLabel: string;
  subPeriod?: DashaSubPeriod;
  current?: boolean;
};

export type KundliReport = {
  settings?: CalculationSettings;
  charts?: Partial<Record<DivisionalChartKind, KundliChart>>;
  dasha?: DashaPeriod[];
  dashaMetadata?: DashaMetadata;
  provenance?: Provenance;
  availability?: Record<string, {
    state: 'available' | 'degraded' | 'unavailable' | 'gated';
    reason?: string;
  }>;
};

export type ComputedKundliReport = Omit<KundliReport, 'provenance' | 'availability'> & {
  provenance: Provenance;
  availability: NonNullable<KundliReport['availability']>;
};

type KundliCommon = {
  mode: 'manual' | 'computed';
  style: ChartStyle;
  chart: KundliChart;
  meta: KundliMeta;
  flags?: KundliFlag[];
  report?: KundliReport;
};

export type Kundli =
  | (Omit<KundliCommon, 'mode'> & { mode: 'manual'; birth?: BirthInput })
  | (Omit<KundliCommon, 'mode' | 'report'> & {
      mode: 'computed';
      birth: BirthInput;
      report: ComputedKundliReport;
    });

export type KundliErrorCode = 'invalid-date' | 'invalid-time' | 'invalid-zone' | 'invalid-place' | 'out-of-range';

export class KundliError extends Error {
  readonly code: KundliErrorCode;

  constructor(code: KundliErrorCode, message: string) {
    super(message);
    this.name = 'KundliError';
    this.code = code;
  }
}
