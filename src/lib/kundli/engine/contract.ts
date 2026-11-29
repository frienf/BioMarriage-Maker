export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

import type { DivisionalChartKind } from '../charts/types.ts';
import type { DashaPeriod } from '../types.ts';

export type FeatureId = 'd1' | 'moon-details' | 'nodes' | 'retrograde' |
  DivisionalChartKind | 'panchang' | 'dasha';

export type EngineId =
  | 'inhouse-ts-astronomy-engine'
  | 'inhouse-vedastro-library'
  | 'inhouse-swisseph'
  | 'user-supplied';

export type Graha = 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'rahu' | 'ketu';

export type ChartFlag =
  | 'time-unknown'
  | 'time-approximate'
  | 'lagna-sensitive'
  | 'moon-boundary'
  | 'graha-sign-ambiguous'
  | 'pre-1955-local-clock-note';

export type TimePrecision =
  | { kind: 'exact' }
  | { kind: 'approximate'; plusMinusMinutes: number }
  | { kind: 'unknown' };

export interface NormalizedBirth {
  localDate: string;
  localTime: string | null;
  utcInstant: string | null;
  utcOffsetMinutes: number | null;
  latE4: number;
  lonE4: number;
  elevationM?: number;
  precision: TimePrecision;
}

export interface PlaceRef {
  label: string;
  lat: number;
  lon: number;
  country?: string;
  elevationM?: number;
  source: 'gazetteer' | 'manual';
  confirmedByUser: true;
}

export interface BirthInput {
  exact: {
    localDate: string;
    localTime: string | null;
    precision: TimePrecision;
    ianaZone: string;
    clockBasis: 'zone-standard' | 'local-mean-time-declared';
    place: PlaceRef;
  };
  inferred: {
    utcInstant: string | null;
    utcOffsetMinutes: number | null;
    tzdataVersion: string;
    dstAmbiguity: 'none' | 'overlap-earlier-chosen';
  };
  language: 'en' | 'hi' | 'mr';
  notice: { policyVersion: string; acceptedAt: string };
}

export interface CalculationSettings {
  ayanamsa: 'lahiri';
  houseSystem: 'whole-sign';
  nodeConvention: 'mean' | 'true';
  topocentric: false;
  rulesetVersion: string;
}

export interface FeatureCapability {
  state: 'available' | 'gated';
  reason?: string;
  validatedAgainst?: string[];
}

export interface EngineCapabilities {
  engine: EngineId;
  version: string;
  features: Record<FeatureId, FeatureCapability>;
  maxConcurrent: number;
}

export interface GrahaPlacement {
  sign: number;
  house: number;
  degInSign?: number;
  nakshatra?: number;
  pada?: 1 | 2 | 3 | 4;
  retrograde?: boolean | null;
}

export interface DivisionalChart {
  lagna: { sign: number; degInSign?: number };
  grahas: Record<Graha, GrahaPlacement>;
}

export interface DashaMetadata {
  system: 'vimshottari';
  yearLengthDays: 365.2425;
  birthInstant: string;
  referenceInstant: string;
}

// Engine output stays provenance-free; the orchestrator is the only authority that adds it.
export interface VedicBundle {
  schema: 'kundli.chart.v1';
  settings: CalculationSettings;
  d1: {
    lagna: { sign: number; degInSign?: number } | null;
    grahas: Record<Graha, GrahaPlacement>;
  };
  d9?: { signs: Record<Graha, number> };
  divisional?: Partial<Record<DivisionalChartKind, DivisionalChart>>;
  dasha?: DashaPeriod[];
  dashaMetadata?: DashaMetadata;
  panchang?: { tithi: number; yoga: number; karana: number };
  flags: ChartFlag[];
}

export interface Provenance {
  authority: EngineId;
  engineVersion: string;
  ephemeris: { source: 'astronomy-engine' | 'swiss-ephemeris' | 'other'; version: string };
  settingsApplied: { ayanamsa: string; ayanamsaDegree?: number; nodeConvention: string };
  inputHash: string;
  bundleId: string;
  correlationId: string;
  calculatedAt: string;
  singleAuthority: true;
}

export interface ChartResult extends VedicBundle {
  provenance: Provenance;
  availability: Record<string, { state: 'available' | 'degraded' | 'unavailable' | 'gated'; reason?: EngineErrorCode }>;
}

export type EngineErrorCode =
  | 'INPUT_INVALID'
  | 'UNSUPPORTED_FEATURE'
  | 'ENGINE_TIMEOUT'
  | 'ENGINE_UNAVAILABLE'
  | 'ENGINE_BAD_OUTPUT'
  | 'ENGINE_SELF_CHECK_FAILED'
  | 'CIRCUIT_OPEN'
  | 'SNAPSHOT_MISMATCH';

export class EngineError extends Error {
  readonly code: EngineErrorCode;
  readonly retryable: boolean;
  readonly correlationId: string;

  constructor(code: EngineErrorCode, retryable: boolean, correlationId: string, safeMessage: string) {
    super(safeMessage);
    this.name = 'EngineError';
    this.code = code;
    this.retryable = retryable;
    this.correlationId = correlationId;
  }
}

export interface VedicEngine {
  readonly id: EngineId;
  readonly version: string;
  capabilities(): EngineCapabilities;
  selfCheck(): Promise<void>;
  calculate(
    birth: NormalizedBirth,
    settings: CalculationSettings,
    opts: { want: FeatureId[]; signal: AbortSignal; correlationId: string; referenceInstant?: string }
  ): Promise<VedicBundle>;
}

export interface CalculateRequest {
  birth: NormalizedBirth;
  settings: CalculationSettings;
  want: FeatureId[];
  referenceInstant?: string;
  signal?: AbortSignal;
  correlationId?: string;
}

export interface KundliBlock {
  birth?: BirthInput;
  chart: ChartResult;
  style: 'north' | 'south';
  report?: {
    dasha?: Array<{ lord: Graha; level: 1 | 2 | 3; startUtc: string; endUtc: string }>;
    dashaMetadata?: DashaMetadata;
    panchang?: { tithi: number; yoga: number; karana: number };
    d9?: { signs: Record<Graha, number> };
    computedAt: string;
    engineVersion: string;
  };
}

export interface KundliOrchestrator {
  calculate(req: CalculateRequest): Promise<Result<ChartResult, EngineError>>;
  verifyForOrder(submitted: KundliBlock): Promise<Result<KundliBlock, EngineError>>;
}

const FEATURE_IDS: FeatureId[] = [
  'd1', 'moon-details', 'nodes', 'retrograde',
  'd2', 'd3', 'd4', 'd7', 'd9', 'd10', 'd12', 'd16', 'd20', 'd24', 'd27', 'd30', 'd40', 'd45', 'd60',
  'panchang', 'dasha'
];

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
] as const;

function rotateRight(value: number, amount: number): number {
  return (value >>> amount) | (value << (32 - amount));
}

function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLength = bytes.length * 8;
  const paddedLength = (((bytes.length + 9 + 63) >> 6) << 6);
  const message = new Uint8Array(paddedLength);
  message.set(bytes);
  message[bytes.length] = 0x80;
  const view = new DataView(message.buffer);
  view.setUint32(paddedLength - 4, bitLength >>> 0);
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  for (let offset = 0; offset < message.length; offset += 64) {
    const words = new Uint32Array(64);
    for (let i = 0; i < 16; i++) words[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotateRight(words[i - 15], 7) ^ rotateRight(words[i - 15], 18) ^ (words[i - 15] >>> 3);
      const s1 = rotateRight(words[i - 2], 17) ^ rotateRight(words[i - 2], 19) ^ (words[i - 2] >>> 10);
      words[i] = (words[i - 16] + s0 + words[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;
    for (let i = 0; i < 64; i++) {
      const s1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
      const choice = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + choice + SHA256_K[i] + words[i]) >>> 0;
      const s0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + majority) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7].map((value) => value.toString(16).padStart(8, '0')).join('');
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`);
  return `{${entries.join(',')}}`;
}

export function inputHash(
  birth: NormalizedBirth | BirthInput,
  settings: CalculationSettings,
  referenceInstant?: string
): string {
  const normalized = 'exact' in birth
    ? {
        utcInstant: birth.inferred.utcInstant,
        latE4: Math.round(birth.exact.place.lat * 1e4),
        lonE4: Math.round(birth.exact.place.lon * 1e4),
        precision: birth.exact.precision
      }
    : birth;
  return sha256Hex(canonicalJson({
    utcInstantMs: normalized.utcInstant === null ? null : Date.parse(normalized.utcInstant),
    latE4: Math.round(normalized.latE4),
    lonE4: Math.round(normalized.lonE4),
    precision: normalized.precision,
    settings,
    rulesetVersion: settings.rulesetVersion,
    ...(referenceInstant === undefined ? {} : { referenceInstant })
  }));
}

const REDACTED_KEYS = new Set([
  'name', 'label', 'date', 'localDate', 'time', 'localTime', 'utcInstant', 'utcOffsetMinutes',
  'lat', 'lon', 'latE4', 'lonE4', 'coordinates', 'place'
]);

export function redact<T>(value: T): T {
  if (Array.isArray(value)) return value.map((entry) => redact(entry)) as T;
  if (!value || typeof value !== 'object') return value;
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!REDACTED_KEYS.has(key)) result[key] = redact(entry);
  }
  return result as T;
}

export function featureIds(): readonly FeatureId[] {
  return FEATURE_IDS;
}
