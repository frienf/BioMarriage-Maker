# Kundli: code integration and interface plan

**Date:** 2026-11-14 **Status:** proposed design; no implementation
**Builds on:** `hybrid-kundli-architecture.md` (types and engine seam), `kundli-calculation-decisions.md`, `engine-audit.md` (interim findings on VedAstro/VedAstro)
**Rule:** nothing here is built, installed or committed until the owner approves.

## 0. What changed since the last revision

1. The owner named the calculation code: **https://github.com/VedAstro/VedAstro**. Q-1 is answered. The source itself is still unread (`engine-audit.md` §1), so source-level questions are open.
2. Public metadata shows the published artifacts are poor production inputs: the NuGet package is from March 2023 and targets .NET 7 with Google API and Blazor dependencies; the Docker image is over three years old and was reported limited. **Any use of VedAstro means building from a pinned source commit.**
3. This document therefore defines (a) how VedAstro's code and a TypeScript engine each plug into the same seam, (b) every module boundary and interface, and (c) the server routes and editor UI that sit on top.

## 1. Integration modes for the VedAstro code

| Mode | What it is | Evidence | Verdict |
|---|---|---|---|
| **I1** | Our thin wrapper (an ASP.NET minimal API) around VedAstro source at a pinned commit, run as an in-house sidecar with no network egress | Needs a source build (NuGet stale); Google and Blazor dependencies compile in; Swiss Ephemeris licence binds; broadest coverage already coded | **Plan B production candidate**, and the **reference runner** in Plan A |
| I2 | The published `vedastro/api` Docker image | 482 MB, last updated over three years ago; a 2025 report calls it limited; possible remote data fetch | **Rejected as published** (rebuild from source is I1) |
| **I3** | Port the rule logic to TypeScript (E2) with Astronomy Engine positions; VedAstro source is the reference. MIT permits porting with notices kept | No Swiss Ephemeris in production; browser-capable; we own correctness | **Plan A production authority** |
| I4 | VedAstro in the browser through Blazor WebAssembly | The library depends on Blazor and JSInterop, but the maintainers moved calculation to the server because a full parallel run took about 1 GB RAM and 30% CPU | **Rejected** |
| I5 | A Swiss Ephemeris JS or WASM wrapper under TypeScript rules (E3) | Known JS wrappers are AGPL-3.0 like Swiss Ephemeris | Alternative to I3 only if a Professional licence is bought |

### Plan A (recommended default) and Plan B

| | **Plan A** | **Plan B** |
|---|---|---|
| Production authority | E2: TypeScript on Astronomy Engine (I3) | I1 sidecar |
| Swiss Ephemeris in production | No | Yes (licence decision before launch) |
| Where preview runs | Browser (promise unchanged) or server | Server only (one-line privacy copy change) |
| VedAstro's role | **Offline reference implementation** run from pinned source in CI and dev only; never deployed | Production engine |
| Oracles | Positions: Swiss-based reference (VedAstro runner, `pyswisseph`). Rules: VedAstro reference plus astrologer charts | Positions: Astronomy Engine and almanac anchors. Rules: astrologer charts |
| Extra ops | none | .NET container, egress deny, version pinning |
| Coverage speed | Slower (we write the arithmetic; Dasha, Panchang, D9) | Faster (code exists), subject to the audit |

**Exactly one authority is active per deployment** (`KUNDLI_ENGINE`), and one per bundle (ADR-003). In Plan A the reference runner never produces a user-visible bundle; it produces files used by comparison tests.

**Choose Plan B only if all hold:** the audit's Plan B criteria pass (`engine-audit.md` §6); counsel records a Swiss Ephemeris path; the owner accepts server-side preview; hosting runs a .NET container; and the coverage gain outweighs the porting cost. **Otherwise Plan A.** Both use the same interfaces below, so the choice can be made at the P0 gate without redesign.

## 2. Module layout and dependency rules

```
src/lib/kundli/
  domain/          types, schema, validate, labels, hash, redact, errors      pure, imported anywhere
  engine/
    contract.ts                                                               interfaces only
    ts/            tz, ephemeris-port, ayanamsa, nodes, ascendant, nakshatra,
                   divisional, panchang, assemble                             Plan A, pure, browser-capable
    ts-report/     vimshottari, panchang-tables, d9-tables                    Plan A, SERVER-ONLY (ADR-013)
    sidecar/       protocol, client                                           Plan B and reference runner, SERVER-ONLY
  astronomy/       adapter                                                    the only importer of astronomy-engine
  server/          orchestrator, compare, breaker, rate-limit                 SERVER-ONLY
  client/          load-engine, places                                        browser
src/templates/kundli/   geometry, view-model, north-chart, south-chart,
                        planet-table, kundli-page, page-theme                 imports domain types only
services/engine-sidecar/ (Plan B only)   wrapper source, Dockerfile pinned to a commit
scripts/kundli-reference/                reference runner (Plan A, CI and dev only)
```

**Dependency rules** (enforced with ESLint `no-restricted-imports` and a bundle-content check; no new package needed):

1. `domain/**` imports nothing from other kundli folders.
2. `engine/ts/**` imports `domain/**` and `astronomy/**` only.
3. Only `astronomy/adapter.ts` imports `astronomy-engine`.
4. `server/**`, `engine/sidecar/**` and `engine/ts-report/**` are never imported from `src/components/**`, any file with `'use client'`, or a client chunk.
5. `src/templates/kundli/**` imports `domain/**` types only, so the print route and the editor draw identical charts.
6. Any file a test imports: erasable TypeScript, relative `.ts` imports, no `@/`, no JSX.

## 3. Interface set (final names)

`BirthInput`, `CalculationSettings`, `Provenance`, `GrahaPlacement`, `ChartFlag`, `ChartResult`, `EngineError` and `EngineErrorCode` are defined in `hybrid-kundli-architecture.md` §6.1 and are not repeated here.

### 3.1 Engine contract (`engine/contract.ts`)

```ts
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export type FeatureId = 'd1' | 'moon-details' | 'nodes' | 'retrograde' | 'd9' | 'panchang' | 'dasha';

export interface EngineCapabilities {
  engine: EngineId;
  version: string;                                     // pinned: git SHA or package version + module SHA
  features: Record<FeatureId, {
    state: 'available' | 'gated';                      // 'gated' is the default for anything not test-proven
    reason?: string;
    validatedAgainst?: string[];                       // oracle ids that passed (validation plan §3)
  }>;
  maxConcurrent: number;
}

export interface NormalizedBirth {
  localDate: string; localTime: string | null;
  utcInstant: string | null; utcOffsetMinutes: number | null;
  latE4: number; lonE4: number;                        // integer degrees × 1e4 (no float formatting drift)
  elevationM?: number;
  precision: TimePrecision;
}

export type VedicBundle = Omit<ChartResult, 'availability'>;

export interface VedicEngine {
  readonly id: EngineId;
  readonly version: string;
  capabilities(): EngineCapabilities;
  selfCheck(): Promise<void>;                          // canary fixtures; throws ENGINE_SELF_CHECK_FAILED
  calculate(birth: NormalizedBirth, settings: CalculationSettings,
            opts: { want: FeatureId[]; signal: AbortSignal; correlationId: string }): Promise<VedicBundle>;
}
```

The orchestrator turns a `VedicBundle` into a `ChartResult` by adding `availability` (everything not requested, not available, or failed is `gated` or `unavailable`, never absent).

### 3.2 Plan A internals (`engine/ts/**`, pure, units in the name)

```ts
// tz.ts
export function localToUtc(localDate: string, localTime: string, ianaZone: string):
  { utcInstant: string; offsetMinutes: number; ambiguity: 'none' | 'overlap-earlier-chosen'; tzdataVersion: string };
  // throws EngineError('INPUT_INVALID') for a nonexistent local time, an unknown zone, an impossible date
  // accepts 'Asia/Kolkata' and 'Asia/Calcutta'

// astronomy/adapter.ts (the only astronomy-engine importer)
export type AstroBody = 'sun'|'moon'|'mercury'|'venus'|'mars'|'jupiter'|'saturn';
export function geocentricEclipticOfDate(body: AstroBody, utc: Date): { lonDeg: number; latDeg: number; distAu: number };
  // GeoVector (aberration on) then Ecliptic (true ecliptic of date); Moon via EclipticGeoMoon; Sun via SunPosition
  // NEVER EclipticLongitude (heliocentric) and never a J2000-ecliptic value
export function greenwichApparentSiderealHours(utc: Date): number;        // confirm in the pinned .d.ts

// ayanamsa.ts / nodes.ts / ascendant.ts / nakshatra.ts
export function lahiriAyanamsaDeg(utc: Date): number;
export function meanLunarNodeLonDeg(utc: Date): number;                   // tropical; Ketu = +180
export function ascendantFromRamc(ramcDeg: number, latDeg: number, obliquityDeg: number): number;
export function ascendantTropicalDeg(utc: Date, latDeg: number, eastLonDeg: number): number;
export function norm360(x: number): number;
export function signOf(siderealLonDeg: number): number;                   // normalises first
export function nakshatraOf(siderealLonDeg: number): { index: number; pada: 1 | 2 | 3 | 4 };
  // padaIndex = floor(x*108/360 + 1e-12); nakshatra = padaIndex >> 2; pada = padaIndex % 4 + 1

// divisional.ts / panchang.ts
export function navamsaSign(siderealLonDeg: number): number;
export function tithiIndex(sunSidDeg: number, moonSidDeg: number): number;
export function yogaIndex(sunSidDeg: number, moonSidDeg: number): number;
export function karanaIndex(sunSidDeg: number, moonSidDeg: number): number;

// ts-report/vimshottari.ts   (SERVER-ONLY)
export interface DashaPeriod { lord: Graha; level: 1 | 2 | 3; startUtc: string; endUtc: string }
export function vimshottariFromMoon(moonSidDeg: number, birthUtc: Date, yearLengthDays: number, levels: 1 | 2 | 3): DashaPeriod[];
```

### 3.3 Sidecar wire protocol v1 (Plan B, and the reference runner)

Internal only: listens on a private interface; never exposed to browsers; the network is deny-all outbound.

| Endpoint | Purpose |
|---|---|
| `POST /v1/bundle` | calculate one bundle |
| `GET /v1/health` | liveness plus `selfCheck` result |
| `GET /v1/manifest` | the exact methods used and a `manifestHash` |

```ts
// engine/sidecar/protocol.ts
export interface BundleRequestV1 {
  protocol: 'kundli-sidecar.v1';
  correlationId: string;
  birth: NormalizedBirth;
  settings: CalculationSettings;
  want: FeatureId[];
}
export interface BundleResponseV1 {
  protocol: 'kundli-sidecar.v1';
  engine: { id: EngineId; version: string; ephemeris: { source: 'swiss-ephemeris'; version: string } };
  manifestHash: string;
  bundle: VedicBundle;
}
export interface ErrorEnvelopeV1 {
  protocol: 'kundli-sidecar.v1';
  error: { code: EngineErrorCode; retryable: boolean; message: string };   // message never echoes input
}
```

- **Auth:** a shared-secret header from our server only (defence in depth; the network path is already private).
- **Limits:** request body ≤ 4 KB; server-side timeout 4 s; at most `maxConcurrent` in flight.
- **Logging:** only correlation id, status and duration. Never a request body.
- **Compatibility:** additive changes only inside v1; a breaking change is v2 with both versions accepted for one release.

The current TypeScript calculation route applies the 4 KiB limit while streaming the
request body and starts its 10-second deadline before body parsing and engine loading.
Its global in-flight cap is two. Per-client admission is enabled only when the
deployment sets `TRUST_PROXY=true` behind a proxy that overwrites forwarding headers;
otherwise forwarding headers are ignored and the global cap remains the only
anonymous-client guard.

### 3.4 Wrapper responsibilities (Plan B, design level only)

The wrapper is our code, not VedAstro's. It: validates the request; builds VedAstro's time and location values from `NormalizedBirth` (VedAstro takes a fixed UTC-offset string, so we pass the offset we computed); **sets the ayanamsa explicitly on every call**; calls only methods listed in the manifest; maps results to `VedicBundle`; refuses any method that would need the network; runs canary fixtures at start and reports the result on `/v1/health`.

**Candidate method mapping.** Names appear in vendor examples; none is source-verified. Each is confirmed by the P0-2 audit and proven by a P3 fixture before its feature leaves `gated`.

| Canonical field | Candidate VedAstro method | Status |
|---|---|---|
| ayanamsa degree | `AyanamsaDegree` | name seen; unverified |
| lagna sign | `HouseSignName(House1)` | name seen; degree unknown |
| graha sign | `PlanetSignName`, `PlanetRasiD1Sign` | name seen |
| degree in sign | `AllPlanetData` (fields unknown) | unverified |
| nakshatra | `MoonConstellation` | Moon only; other grahas unknown |
| pada | none seen | unverified |
| retrograde | none seen | unverified |
| Rahu and Ketu convention | none seen | **unverified (U3)** |
| D9 | `AllHouseNavamshaSigns` | name seen |
| tithi, yoga, karana | `LunarDay`, `Yoga`, `Karana` | names seen |
| Dasha | `DasaAtRange` | name seen; year length unknown |

**Container posture:** non-root, read-only filesystem, deny-all egress, memory and CPU limits sized from the P3 benchmark, built from a pinned commit with a pinned SDK, with an SBOM and a licence-notice file.

### 3.5 Reference runner (Plan A; CI and dev only)

`scripts/kundli-reference/` builds VedAstro from a pinned commit in a container, runs it with `--network none`, feeds it the validation fixtures, and writes `tests/fixtures/reference/vedastro-<sha>.json`. These files are **a reference, not truth**: they show where our engine and VedAstro's interpretation differ, and each difference is judged against the astrologer charts. The runner is never deployed and never serves a user. (Counsel confirms that internal, non-distributed use of Swiss Ephemeris in CI is acceptable; ADR-010 item 4.)

### 3.6 Orchestrator and policies (`server/orchestrator.ts`)

```ts
export interface KundliOrchestrator {
  calculate(req: CalculateRequest): Promise<Result<ChartResult, EngineError>>;
  verifyForOrder(submitted: KundliBlock): Promise<Result<KundliBlock, EngineError>>;   // recompute, compare, return SERVER block
  ensureReportExtras(orderToken: string): Promise<Result<ReportExtras, EngineError>>;  // idempotent; server-only modules
}
export interface Budgets { callTimeoutMs: number; requestBudgetMs: number }          // proposed 5000 and 12000
export interface RetryPolicy { maxRetries: number; retryOn: Array<'connect-error'>; backoffBaseMs: number; jitter: 'full' }   // proposed 1 and 300
export interface BreakerPolicy { failures: number; windowMs: number; probeAfterMs: number }   // proposed 5, 30000, 30000; sidecar only
```

Values are proposals to be set from measurements. In Plan A with an in-process engine the retry and breaker policies are unused.

### 3.7 Biodata block and report extras

```ts
export interface KundliBlock {
  birth?: BirthInput;                 // required when the chart was calculated; absent for a purely manual chart
  chart: ChartResult;                 // authority 'user-supplied' for manual or edited charts
  style: 'north' | 'south';
  report?: ReportExtras;              // present only for a paid standalone report
}
export interface ReportExtras {
  dasha?: DashaPeriod[]; panchang?: { tithi: number; yoga: number; karana: number };
  d9?: { signs: Record<Graha, number> };
  computedAt: string; engineVersion: string;
}
```

It lives in the existing optional biodata field. There is no schema or column change.

### 3.8 Compare, view model, theme

```ts
export interface FieldBudgets { planetLonDeg: number; ayanamsaDeg: number; lagnaLonDeg: number; dashaDays: number; riseSetMinutes: number }   // values in validation plan §4; discrete fields are always exact
export interface ComparisonReport { rows: Array<{ fixture: string; field: string; engine: unknown; oracle: unknown; delta: number | null; budget: number | 'exact'; pass: boolean; oracleIndependent: boolean; normalisations: string[] }> }
export interface ChartViewModel { style: 'north' | 'south'; cells: ChartCell[]; legend: string[]; a11yLabel: string; sourceBundleId: string }
export interface ChartCell { id: number; sign: number; labels: string[]; box: { x: number; y: number; w: number; h: number }; hidden: number }
export interface PageTheme { paper: string; ink: string; accent: string; rule: string; head: string; body: string; headWeight: number;
  frame: { kind: 'plain' } | { kind: 'rule' } | { kind: 'devotional'; motif: string } }
```

North and South geometry and the label-fit rule are reused from the prior spec.

## 4. Server routes and error mapping

### 4.1 `POST /api/kundli/calculate`

Optional in Plan A (the browser calculates; the route serves report-grade features and a fallback) and primary in Plan B.

- **Request:** `{ birth: BirthInputExact; settings?: Partial<CalculationSettings>; want: FeatureId[]; language: Locale }`. The server fills defaults and rejects any field not in the schema. No name, place label or photo is accepted.
- **200:** `{ chart: ChartResult }`.
- **Error:** `{ error: { code, messageKey, correlationId, retryable } }`.
- **Guards:** zod validation; supported birth years 1900 to the present (outside that range calculation is refused and the manual path is offered); rate limit per IP hash and per order token; body ≤ 4 KB; POST only; no body logging.

| Condition | HTTP | `messageKey` |
|---|---|---|
| `INPUT_INVALID` | 400 | `kundli.error.input` |
| `UNSUPPORTED_FEATURE` | 422 | `kundli.error.unsupported` |
| `ENGINE_TIMEOUT` | 504 | `kundli.error.slow` |
| `ENGINE_UNAVAILABLE`, `CIRCUIT_OPEN` | 503 with `Retry-After` | `kundli.error.unavailable` |
| `ENGINE_BAD_OUTPUT`, `ENGINE_SELF_CHECK_FAILED` | 500, no retry, alert | `kundli.error.internal` |
| Rate limited (HTTP level) | 429 | `kundli.error.rate` |

### 4.2 `POST /api/orders` (extension)

The body gains `biodata.kundli?: KundliBlock`. The server runs the biodata schema, then `verifyForOrder` for a computed chart (recompute, compare discrete outputs and degrees to 1e-6°, store the **server** block) or schema plus consistency checks for a `user-supplied` chart; then a glyph check on the place label (`unsupportedIn`); then `priceFor`. A mismatch returns `409 { field: 'kundli', code: 'SNAPSHOT_MISMATCH' }` and the editor offers "Recalculate".

### 4.3 Paid report

1. The standalone report is a catalogue product on the normal order and payment path.
2. On first download (inside the existing route, after `consumeDownload`), `ensureReportExtras(token)` computes report-grade extras with the server-only modules, stores them in the snapshot, then the PDF renders from stored data. It is idempotent.
3. If it fails, the existing failure path restores the allowance (the route already gives the download back on a render failure) and the user sees `kundli.error.unavailable`.
4. `/print/kundli/<token>` renders only stored data and never runs an engine, so reprints are reproducible.

## 5. Editor and UI interface

### 5.1 Component tree

```
EditorShell (existing)
└─ KundliStep                      props: { value: KundliBlock | undefined; onChange(next | undefined); biodata: BiodataDraft; locale }
   ├─ ModeChooser                   skip | enter chart | calculate
   ├─ CalculatePanel
   │  ├─ BirthDetailsForm           date, time, precision (exact | approximate ±N | unknown); prefilled from the biodata
   │  ├─ PlacePicker                gazetteer search, manual lat/lon, explicit confirm
   │  ├─ ZoneSelect                 IANA list, Asia/Kolkata pinned first, alias dropped
   │  ├─ OldClockNote               shown for a date before 1955-04-01 in Asia/Kolkata
   │  ├─ CalculateButton + StatusLive   (aria-live)
   │  └─ ResultSummary + FlagsPanel
   ├─ ManualPanel
   │  ├─ StylePicker                north | south
   │  ├─ LagnaPicker                (north only)
   │  └─ HouseListEditor            12 rows of at least 48 px; each opens GrahaToggleSheet (9 toggles)
   └─ ChartPreview                  ChartSvgRenderer, the same component the print route uses
```

### 5.2 State machine

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Manual: choose enter chart
  Idle --> Form: choose calculate
  Form --> Validating: submit
  Validating --> Form: invalid, inline errors
  Validating --> Calculating: valid
  Calculating --> Result: ok
  Calculating --> Failed: EngineError
  Failed --> Calculating: retry if retryable
  Failed --> Manual: switch to manual
  Result --> Form: edit inputs
  Result --> Manual: edit a value, becomes user-supplied
  Manual --> Idle: skip or clear
  Result --> [*]: accept
```

### 5.3 Rules the UI enforces

- Editing any value of a calculated chart switches it to `user-supplied` and shows "Edited: this chart will be printed as supplied."
- Flags appear in plain words (`time-unknown`, `time-approximate`, `lagna-sensitive`, `moon-boundary`, `graha-sign-ambiguous`). They are shown in the editor and never printed.
- A North chart with no Lagna is not drawn; a note says so. A South chart is always drawn.
- Rahu and Ketu are shown for a **calculated** chart only when their feature is `available` for the active engine; manual entry always allows them.
- If the engine chunk fails to load or the route is unavailable, the step shows retry and the manual path; the biodata is never blocked.
- Drafts stay on the device. Birth details in a draft are cleared with the draft (draft storage mechanism to confirm in P0-1).

### 5.4 Accessibility and i18n

- The chart `svg` has `role="img"` and an `aria-label` listing every graha and sign; a real `table` carries the same data. Status changes use `aria-live`. House rows are keyboard operable with visible focus; touch targets at least 44 px; reduced motion respected.
- Message namespace `kundli.*` in `en`, `hi`, `mr`, with groups `step`, `form`, `place`, `zone`, `flags`, `result`, `manual`, `error`, `oldClock`. Chart labels and abbreviations are in `domain/labels.ts` by `DocLocale`. Both pass `unsupportedGlyphs`, and the parity test must pass.

### 5.5 Standalone pages

`/[locale]/kundli` (landing) and the existing editor with a reduced step list for `docKind: 'kundli'` templates. The free preview shows the chart; the paid report follows §4.3.

## 6. Integration sequences

**Plan A: browser preview, server verification at order**

```mermaid
sequenceDiagram
  participant U as Editor (browser)
  participant E as E2 engine (lazy chunk)
  participant R as /api/orders
  participant O as Orchestrator
  U->>E: calculate(birth, settings)
  E-->>U: ChartResult (authority: E2)
  U->>R: biodata + KundliBlock
  R->>O: verifyForOrder
  O->>O: recompute with the same module, compare discrete outputs
  O-->>R: server KundliBlock
  R->>R: priceFor, store server block
```

**Plan A: CI reference comparison**

```mermaid
sequenceDiagram
  participant C as CI job
  participant V as VedAstro reference runner (offline)
  participant T as E2 engine
  participant X as ComparisonService
  C->>V: fixtures (network none)
  V-->>C: reference JSON (committed, labelled reference)
  C->>T: same fixtures
  T-->>C: charts
  C->>X: compare with budgets
  X-->>C: ComparisonReport (largest delta per field)
```

**Plan B: server calculation through the sidecar**

```mermaid
sequenceDiagram
  participant U as Editor
  participant A as /api/kundli/calculate
  participant B as Orchestrator
  participant S as Sidecar (egress denied)
  U->>A: birth + settings + want
  A->>B: calculate
  B->>S: POST /v1/bundle (timeout, one retry on connect error)
  S-->>B: BundleResponseV1
  B->>B: breaker, validate schema, add availability
  B-->>U: ChartResult
```

## 7. Testing seams

- **`FakeEngine`**: a deterministic stub that returns fixture charts for unit and UI tests, so UI work never waits on an engine.
- **Dev-only URL flags** (ignored in production): `?kundliEngine=fail|slow|fake`, as in the prior plan, to drive the error and loading states in Playwright.
- **Protocol tests** for the sidecar client with a stub server: timeouts, malformed output, missing and extra fields, schema version mismatch, process down.
- **Mapping tests** per row of the §3.4 table: each canonical field has a fixture proving it before the feature leaves `gated`.
- **Lint and bundle checks**: the dependency rules in §2 and "no `ts-report` or `server` code in any client chunk".

## 8. Versioning and pins

| Item | Pinned as |
|---|---|
| Engine (Plan A) | package version of `astronomy-engine` (exact) plus the module's git SHA |
| Engine (Plan B) and reference runner | VedAstro git SHA, SDK version, wrapper SHA |
| Ruleset | `rulesetVersion` string, stored in `settings` |
| Schema | `kundli.chart.v1`, additive changes only |
| Protocol | `kundli-sidecar.v1` |
| Method list | `manifestHash` in provenance |

## 9. Consequences for the other documents

- Architecture §3.2 and §3.4: the audit status and the VedAstro facts are updated.
- ADR-002: now records the evidence and Plans A and B.
- Roadmap: P0-2 points at `engine-audit.md`; P3-1 gains the reference runner; new questions Q-16 to Q-20.
- Validation plan §3: the VedAstro reference runner is a Swiss-based, rule-level reference under Plan A.

## 10. New open questions

| # | Question | Gate |
|---|---|---|
| Q-16 | Plan A or Plan B (§1)? | P0-5 |
| Q-17 | Counsel: is internal, non-distributed CI use of Swiss Ephemeris through the reference runner acceptable? | P3-1 |
| Q-18 | Supported birth-year range: 1900 to present? Earlier or later births are manual-only. | P2-5 |
| Q-19 | Compute paid report extras on first download (proposed) or at payment confirmation? | P4-3 |
| Q-20 | For Plan B: which .NET runtime builds the wrapper, who maintains it, and does hosting allow the container? | P0-5 |
