# In-house Kundli system: architecture

**Status:** design only, awaiting owner approval. No code, dependency, schema, payment or deployment change has been made.
**Date:** 2026-11-14 (every "checked" date below is this date)
**Revision:** v2. v1 assumed a hosted VedAstro API. The owner has decided that **no external API is used and everything is calculated in-house** from calculation code already in GitHub. This revision replaces v1 entirely. The facts learned about the hosted service are kept in ADR-002 as the reasons that option was closed.
**Companion documents:** `kundli-calculation-decisions.md` (ADRs), `kundli-validation-plan.md`, `kundli-implementation-roadmap.md`
**Prior art in this project:** `docs/superpowers/specs/2026-11-13-kundali-design.md` and its plan describe an in-house, browser-side design on Astronomy Engine. This design generalises it so the engine behind the seam can be the GitHub code or that TypeScript engine.

## 0. Read this first

**Evidence limits.**
1. I could not open the live repository in this session. "As-Is" comes from the snapshot shared earlier in this conversation (README, package.json, plans, specs, scripts and a cropped set of `src/` files). Every claim carries a path. What the snapshot cannot show is listed in §2.3 as **UNVERIFIED**.
2. **The calculation code is now named: https://github.com/VedAstro/VedAstro.** I could read only public metadata, not the source, because GitHub blocks automated access to its tree pages. `engine-audit.md` records what is verified and what needs a local clone (§3.4 here is the checklist; `engine-audit.md` §5 is the command-level procedure). The interface and integration plan is `kundli-integration-interfaces.md`.

**Headline conclusions**

1. The shape is a **modular monolith** in the existing Next.js app. Calculation sits behind one interface, `VedicEngine`. **Exactly one engine is the authority for any chart bundle**, and no field is ever taken from a second engine.
2. Three in-house engine candidates fit the seam: **E1** the VedAstro library (MIT, .NET) run as a sidecar in our infrastructure; **E2** a TypeScript engine on Astronomy Engine; **E3** Swiss Ephemeris through a binding. Section 4 and ADR-002 compare them. The audit decides; if it cannot establish licence and coverage, the default recommendation is E2. Public metadata shows the published VedAstro artifacts are stale (NuGet March 2023 on .NET 7; Docker image over three years old), so any E1 use means building from a pinned source commit. The recommended default is **Plan A**: E2 in production, with VedAstro built from pinned source as an offline reference implementation in CI. **Plan B** runs VedAstro in production behind the same interface (`kundli-integration-interfaces.md` §1).
3. **Astronomy Engine's role depends on the engine.** Under E2 it is the astronomical base of the *whole* bundle (still one authority). Under E1 or E3 it is the independent oracle and optional astronomy extras. It is never mixed into an E1 or E3 bundle.
4. **An oracle must be independent of the engine under test.** If the engine uses Swiss Ephemeris, a Swiss-Ephemeris fixture proves nothing; use Astronomy Engine and published almanac anchors instead. If the engine uses Astronomy Engine, use Swiss Ephemeris fixtures (§ validation plan).
5. The old third-party privacy blocker is gone. A smaller one remains: the README says details stay in the browser until an order exists. Browser-side calculation (E2) keeps that literally true. Server-side calculation (E1, E3) means birth details reach *our* server at preview time, which needs a one-line change to the privacy copy and no persistence before an order.
6. A **manual chart path** (the family keys in a chart their astrologer gave them) needs no engine at all. It ships first and stays available if anything fails.

**Blockers requiring owner or counsel action before engine integration**

| ID | Blocker | Why it matters |
|---|---|---|
| B-1 | The VedAstro source is unaudited (only public metadata read) | Network calls, conventions and coverage decide Plan A or Plan B (`kundli-integration-interfaces.md` §1). |
| B-2 | Swiss Ephemeris licence path, *if* the code uses it | It is dual-licensed (AGPL or Professional) and the choice binds before any public service using it is activated. |
| B-3 | Where calculation runs versus the privacy promise | Server-side preview changes "stays in the browser". |
| B-4 | The code's conventions and outputs are unverified (node convention, ayanamsa default, pada, retrograde, dosha rules) | They must be characterised, then validated, before display. |
| B-5 | No repository checkout in this session | File-level plan is provisional. |
| B-6 | No trusted Vedic reference dataset yet | Needed for Lagna, D9, Dasha and Panchang. |

## 1. Goal and non-goals

**Goal.** (a) A compact marriage Kundli (D1 chart plus a few chosen fields) embedded in the existing biodata PDF; (b) a standalone Kundli Maker with a paid detailed PDF. Both consume one canonical, versioned Vedic result, in English, Hindi and Marathi, without weakening the purchase flow or privacy.

**Non-goals for v1.** Predictions, dosha verdicts, Ashtakoota scores, two-person matching, remedies, user accounts, any external calculation API, any claim that astrology is scientifically validated. Astronomical precision and fidelity to a Jyotish tradition are separate claims; the product states only the first, and only where it can be measured.

## 2. As-Is architecture (from the shared snapshot)

### 2.1 Responsibilities and evidence

| Area | Evidence (path in snapshot) | What it does |
|---|---|---|
| Framework | `package.json`, `next.config.ts`, `tsconfig.json` | Next 15.5.4, React 19.1.0, TypeScript ^5.9.3 strict; `serverExternalPackages: ['playwright','postgres']`. |
| Routing and locales | `src/middleware.ts`, `src/app/[locale]/**` | next-intl 4, locales `en`, `hi`, `mr`; the print route has no locale prefix (excluded in the middleware matcher). |
| Data model | `src/lib/biodata.ts` (not shown), `src/app/api/orders/route.ts` | One zod schema (zod ^4.1.12) for all templates; `biodataSchema`, `checkBiodata`, `emptyBiodata`, `DocLocale`. |
| Database | `drizzle.config.ts`, `docker-compose.yml`, `src/lib/db/*` (not shown) | Drizzle on Postgres, two tables per the README; `orders` holds token, number, price, status, counters, expiry, biodata and PDF path (inferred from `scripts/e2e-check.ts`). |
| Auth / session | none found | No accounts. An order is a bearer-token capability (`/orders/<token>`, `/print/<token>`, `/api/download/<token>`). |
| Editor state | `src/components/editor/*` (not shown), `README.md` | Multi-step editor, drafts in the browser (storage mechanism UNVERIFIED). |
| Template system | `src/templates/catalog.ts`, `render.tsx`, `base-parts.tsx`, `rows.ts`, `devotional*.tsx`, `chitra*.ts(x)`, `artwork.tsx` | Fixed 794 × 1123 CSS px A4 sheet; layouts as React; `buildSections()` converts the biodata to printable rows once. |
| PDF | `src/lib/pdf.ts`, `src/app/print/[token]/page.tsx`, `print-ready.tsx` | Playwright (Chromium) prints `/print/<token>` from the *same React components* as the preview after fonts and images decode (`data-print-ready="true"`), cached under `STORAGE_DIR`. README ADR-004 rejects client-side PDF generation. |
| Fonts and shaping | `src/lib/fonts.ts` (not shown), `src/app/[locale]/layout.tsx` | next/font faces applied via `templateFontClass`; Indic shaping is Chromium's. `src/lib/glyphs.ts` (`unsupportedGlyphs`, `unsupportedIn`) rejects characters that would print as boxes. |
| Payments | `src/lib/razorpay.ts`, `src/app/api/payments/{webhook,verify}`, `src/lib/orders.ts` | Razorpay; HMAC-verified, idempotent webhooks; price from the catalogue stored on the order and never recomputed; downloads consumed by one atomic conditional update (`consumeDownload`). |
| Privacy and retention | `README.md`, `src/app/api/orders/route.ts`, `scripts/sweep.ts` | Details stay in the browser until an order is created ("the first moment a biodata reaches the server"); erased 14 days after purchase by `npm run sweep`; `eraseOrder` also removes the PDF. |
| Tests and checks | `tests/*.test.ts`, `scripts/{fit-check,proof-sheet,e2e-check,motion-check,brand-check}.ts` | `node:test` with `--experimental-strip-types`, so tested files use erasable TypeScript, relative `.ts` imports, no `@/`, no JSX. `fit` fails an overflowing template; `proofs` fails a rasterised devotional or chitra PDF. `e2e` needs Postgres. |
| Deployment | none | No Dockerfile for the app; the host needs Node, Chromium and a writable `STORAGE_DIR`, so it is **not** a pure serverless target (UNVERIFIED). |
| Instructions and skills | not in snapshot | No `AGENTS.md`, `CLAUDE.md` or `DESIGN.md` appeared. `docs/superpowers/**` shows a spec-then-plan convention. |
| Existing Kundli fields | not verifiable | The README says cultural fields are optional, so rashi, nakshatra or gotra fields probably exist in `biodata.ts`. UNVERIFIED. |

### 2.2 Compatibility constraints

1. A biodata without a Kundli keeps rendering pixel-identical, at the same price and page count.
2. The price is decided once and stored on the order. Page count is derived (`pages` is per template today, 1 or 2).
3. Tested files cannot use non-erasable TypeScript or the `@/` alias.
4. Kundli SVG is plain vector (no `<pattern>`, gradient, filter or mask) or `npm run proofs` fails.
5. The print route is unauthenticated except by token and renders stored data; it never runs an engine.
6. Erasure (`eraseOrder`) removes any Kundli snapshot with the rest of the biodata.

### 2.3 UNVERIFIED items

`biodata.ts`, `rows.ts` and `render.tsx` internals; editor draft storage; `orders` column list; hosting and Chromium availability; presence of `AGENTS.md`, `CLAUDE.md`, `DESIGN.md` and project skills; existing horoscope fields; **the whole GitHub calculation codebase**. All are re-audited in roadmap phase P0.

### 2.4 Risk register

| ID | Risk | L | I | Mitigation |
|---|---|---|---|---|
| R-01 | Server-side preview contradicts the "stays in the browser" copy | M | H | Choose where calculation runs deliberately (ADR-009); change copy; no persistence before order. |
| R-02 | GitHub code carries an unexpected licence or dependency (AGPL, Swiss Ephemeris) | M | H | P0 licence and dependency audit; ADR-010; counsel. |
| R-03 | The code makes outbound network calls (location or time-zone lookups) | M | H | Source audit and an egress-deny test; replace with the in-house gazetteer. |
| R-04 | Wrong sign, nakshatra or lagna at boundaries | M | H | Boundary flags, independent oracle, exact-match fixtures. |
| R-05 | Node convention (mean or true) differs between tools | H | M | Record it in settings; do not display Rahu or Ketu until validated for that convention. |
| R-06 | Mixed-authority chart | L | H | One-provenance bundle type and a CI invariant (ADR-003). |
| R-07 | Oracle not independent of the engine (same ephemeris) | M | H | Oracle-independence matrix (validation plan §3). |
| R-08 | Historical clocks (wartime, Bombay and Calcutta local time) | M | M | IANA data plus an editor note; no guessing. |
| R-09 | Paid report data computed free in the browser | M | M | Report-grade modules are server-only (ADR-013). |
| R-10 | Engine regression after an update | M | H | Pinned version, characterisation tests, canary self-test at start. |
| R-11 | Birth data in logs | M | H | `redact()` wrapper and a log-scrub test. |
| R-12 | Kundli data outliving the 14-day policy | L | H | Snapshot only in `orders.biodata`; no side stores (ADR-005). |
| R-13 | Overflow on the A4 page | M | M | `fit` plus a kundli page check in every language. |
| R-14 | Hindi and Marathi terminology errors | M | M | Native review gate; glyph test. |
| R-15 | Sidecar (E1) unavailable or slow | M | M | Timeouts, one idempotent retry, breaker; manual path. |
| R-16 | Published VedAstro artifacts are stale (NuGet 2023 on net7.0; Docker image over three years old) | H | M | Build from a pinned source commit only; never consume the NuGet package or image as published. |
| R-17 | Compiled-in Google and Blazor dependencies and a possible remote data fetch hide network calls | M | H | Source audit (`engine-audit.md` §5), deny-all egress and an offline run. |
| R-18 | Extracting the calculation core from a UI-coupled, multi-project solution is costly | M | M | Plan A uses it only as a reference; Plan B requires the audit's extraction criterion. |
| R-19 | The reference runner's output is mistaken for truth | M | M | Labelled reference; every difference is judged against astrologer charts and Swiss or almanac oracles. |

## 3. External facts, verified at check date

### 3.1 Astronomy Engine (AE)

| Fact | Source |
|---|---|
| MIT licence; npm `astronomy-engine` v2.1.19, last npm publish 2023-12; no runtime dependencies; bundled TypeScript typings | npm, snyk, depscope package pages |
| Browser and Node.js supported; generated from `astronomy.ts` | `source/js/README.md` |
| Stated accuracy about 1 arcminute (VSOP87 and NOVAS C 3.1); one downstream project states it for roughly 1700 to 2200 | `source/js/README.md`; downstream README |
| Geocentric position: `GeoVector(body, date, aberration)` in J2000 mean equator (EQJ); `Ecliptic(eqj)` converts to **true ecliptic of date (ECT)**; `EclipticGeoMoon(date)` and `SunPosition(date)` return ECT | `source/js/README.md` |
| `EclipticLongitude(body, date)` is **heliocentric**. It is not a birth-chart longitude | same |
| `SearchMoonNode` and `NextMoonNode` return **crossing events** (times), not node longitudes | same (`NodeEventInfo`) |
| Rise and set `SearchRiseSet`; `MoonPhase`; `SearchMoonQuarter`; `Seasons`; topocentric `Equator` with `Observer(lat, lon, height)` | same |
| Time: calculations are in UTC via `AstroTime`; UT1 and UTC are treated as equal; TT from an Espenak and Meeus delta-T fit | same |
| Not in the topic index: ascendant, houses, ayanamsa or sidereal zodiac, node longitudes (an absence, not a statement) | same |
| The `master` README can describe functions newer than the last npm release. Verify against the pinned package's `.d.ts` | observed: README breadth versus npm v2.1.19 from 2023 |
| Aggregator health scores are middling (single maintainer); a maintainability risk only | depscope, snyk (third-party scores) |

### 3.2 VedAstro (relevant now only as a candidate source of in-house code)

| Fact | Source |
|---|---|
| Repository MIT licensed; Python library MIT; Go SDK MIT | GitHub, PyPI, pkg.go.dev |
| Non-profit and open source. Its README describes its own development style as deliberately "chaotic" for speed and low cost, which is a stability signal, not a defect | GitHub README |
| Ships a **.NET library** (NuGet) and a **Docker image of the full API stack** that can be self-hosted. **Both are stale:** `VedAstro.Library` 1.2.0 was published 2023-03-22 for net7.0; the `vedastro/api` image (482 MB) was last updated over three years ago, and a 2025 comment calls it limited | GitHub README; NuGet; Docker Hub; GitHub discussion |
| The library depends on `SwissEphNet`, `Google.Apis` (Auth and Calendar), Blazor WebAssembly, JSInterop and others, so it is UI-coupled and carries network-capable dependencies | NuGet |
| Vendor statement: powered by Swiss Ephemeris | vendor API page, GitHub topics |
| An older Python package (v1.22.x) embedded the .NET library through a CLR wrapper **yet still contacted a live server for location data**. v1.23.x are thin REST clients. If the library has similar location or time-zone lookups it would violate "all in-house" | PyPI release pages |
| 47 ayanamsa systems; **the documented default is inconsistent** (Raman on some pages, Lahiri on another), so an in-house build must set it explicitly | PyPI release pages |
| Method counts disagree across the project's own pages ("200+", "596", "684", "707"), so any pinned method list must be generated from source | multiple |
| Method names seen in examples: `PlanetSignName`, `HouseSignName`, `AllPlanetData`, `AllHouseData`, `PlanetRasiD1Sign`, `MoonConstellation`, `LunarDay`, `Yoga`, `Karana`, `AllHouseNavamshaSigns`, `DasaAtRange`, `MatchReport`, `AyanamsaDegree` | PyPI, Go SDK, API page |
| Time is a fixed UTC-offset string and 24-hour only; no IANA zone input | vendor API page |
| **Not verified:** node convention; response shapes; how Mangal Dosha, retrograde and pada are computed; whether the library's location features need the network | not found in public documentation |

The hosted service itself (5 requests per minute free, $1 per month "unlimited", marketing-only SLA, API key accepted in GET URLs, host `vedastro.zaishi.net`) is **out of scope** by decision; see ADR-002.

### 3.3 Swiss Ephemeris (underlying licence)

| Fact | Source |
|---|---|
| Astrodienst; based on JPL DE ephemerides (DE441 since May 2026); 0.001 arcsecond precision with compressed files; the Moshier mode needs no data files | `astro.com/swisseph/swephinfo_e.htm` |
| **Dual licence:** (a) GNU AGPL or (b) Swiss Ephemeris Professional License. The developer must choose *before distributing software containing it and before any public service using it is activated* | same |
| Choosing AGPL obliges placing the "whole software project" under the AGPL or a compatible licence | same |
| The authors have no control over derived works or services | same |

This is a factual summary, not legal advice (ADR-010).

### 3.4 P0 audit checklist for the GitHub calculation code

Read-only. Record the answer to each in a findings file. **Interim results and a command-level procedure are in `engine-audit.md`.**

1. Repository, commit SHA, language and runtime; builds and tests pass locally?
2. Own licence and every dependency's licence, specifically any AGPL, GPL or Swiss Ephemeris component, including data files.
3. Astronomical base: Swiss Ephemeris, Astronomy Engine, own theory, or another.
4. Outbound network access anywhere in the calculation path (geocoding, time zones, telemetry). List every call site.
5. Coordinate conventions: tropical or sidereal, apparent or true, geocentric or topocentric, frame, time scale.
6. Ayanamsa options and the **default**; house system; node convention.
7. Outputs actually implemented: lagna, 9 graha signs and degrees, retrograde, nakshatra and pada, D9, Panchang, Dasha (and its year-length convention), dosha rules, matching.
8. Existing tests and what they treat as truth.
9. Determinism, speed and memory on the fixtures in the validation plan.
10. Maintenance state and how updates would be pinned.

## 4. Proposed architecture

### 4.1 Principles

1. **One authority per bundle.** Lagna, planets, D9, Dasha and Panchang come from one engine, one settings set, one provenance record.
2. **The engine is a seam.** `VedicEngine` is an interface; E1, E2 and E3 are implementations.
3. **Stateless until purchase.** Nothing about birth is stored server-side before an order exists.
4. **The print route never runs an engine.** It renders the stored snapshot, so reprints are reproducible.
5. **Fail closed.** No fabricated chart. Missing data is shown as missing.
6. **Every displayed field has exactly one source.**
7. **Egress-deny the engine.** Whatever runs the calculation has no outbound network access, which makes "everything in-house" mechanically true.

### 4.2 Engine candidates

| | E1: VedAstro library as sidecar | E2: TypeScript engine on Astronomy Engine | E3: Swiss Ephemeris binding |
|---|---|---|---|
| Source of positions | Swiss Ephemeris (vendor statement) | Astronomy Engine (MIT) | Swiss Ephemeris |
| Runtime | .NET container next to Next.js | in-process JS; also runs in the browser | native or WASM |
| Coverage today | Broad (Dasha, Panchang, D9, matching exist as code) | We write the arithmetic: sidereal, ascendant, nodes, nakshatra, D9, Dasha, Panchang | positions only; rules still ours |
| Licence exposure | MIT code plus the Swiss Ephemeris dual-licence choice | MIT, no Swiss Ephemeris | the Swiss Ephemeris dual-licence choice |
| Privacy | server-side preview; first-party only | can stay fully in the browser | server-side preview |
| Offline calculation | no | yes (browser) | no |
| Main risks | .NET operations; hidden network calls; licence choice | We own correctness; Dasha and Panchang effort | licence choice; binding maintenance |
| Independent oracle | Astronomy Engine and almanac anchors | Swiss Ephemeris (pyswisseph) fixtures | Astronomy Engine and almanac anchors |

The decision is made at the P0 gate from the audit (§3.4). **Default if the audit cannot settle licence and coverage: E2** for the v1 scope (D1, Lagna, Rashi, Nakshatra and Pada, Panchang basics, D9). Switching authority later is allowed only as a whole-bundle replacement for *new* bundles; stored snapshots are never re-derived.

### 4.3 Component diagram

```mermaid
flowchart LR
  subgraph Browser
    UI["Editor / Kundli Maker UI"]
    MAN["Manual chart entry"]
    PREV["Preview: ChartSvgRenderer"]
    EB["VedicEngine (E2 only, lazy chunk)"]
  end
  subgraph Server["Next.js server (modular monolith)"]
    API["POST /api/kundli/calculate"]
    ORCH["KundliOrchestrator"]
    ENG["VedicEngine in-process (E2)"]
    SC["Engine sidecar, egress denied (E1 or E3)"]
    AA["AstronomyAdapter (oracle and extras)"]
    CMP["ComparisonService (diagnostics only)"]
    ORD["POST /api/orders (existing)"]
    PRINT["/print/token (existing)"]
    PDF["Chromium PDF (existing)"]
  end
  DB[("Postgres: orders.biodata")]
  UI --> EB
  UI -->|"server-side variants"| API
  API --> ORCH
  ORCH --> ENG
  ORCH -.-> SC
  ORCH -.->|"advisory"| CMP
  AA -.-> CMP
  MAN --> PREV
  UI --> PREV
  UI -->|"order + submitted snapshot"| ORD
  ORD -->|"recompute and compare; store server result"| ORCH
  ORD --> DB
  PRINT --> DB
  PRINT --> PDF
```

### 4.4 Sequence diagrams

**Preview, order, print**

```mermaid
sequenceDiagram
  participant U as User browser
  participant A as calculate (browser engine or API)
  participant O as KundliOrchestrator
  participant R as /api/orders
  participant P as /print/token
  U->>A: birth input + settings
  A->>A: validate; normalise to UTC offset with IANA data
  A->>O: calculate (E2 in the browser, or E1/E3 on the server)
  O-->>U: ChartResult (one authority, flags)
  U->>R: biodata + submitted ChartResult
  R->>O: recompute from birth + settings
  O-->>R: server ChartResult
  R->>R: compare; reject on mismatch; store the SERVER result
  Note over P: after payment
  P->>P: render stored snapshot (no engine run)
```

**Engine failure**

```mermaid
sequenceDiagram
  participant U as User
  participant A as /api/kundli/calculate
  participant S as Engine (sidecar or in-process)
  U->>A: calculate
  A->>S: call (timeout)
  S--xA: timeout or error
  A->>S: one idempotent retry
  S--xA: fail
  A-->>U: clear message, manual chart entry offered, biodata unaffected
```

### 4.5 Trust zones

```mermaid
flowchart TB
  subgraph Z1["Zone 1: browser"]
    F["Birth form, drafts, manual chart, E2 engine"]
  end
  subgraph Z2["Zone 2: our infrastructure (redacted logs, egress denied for engine)"]
    S["Orchestrator, sidecar engine, verification"]
  end
  subgraph Z3["Zone 3: our database (14-day erase)"]
    D["Snapshot inside orders.biodata"]
  end
  F -->|"server variants only"| S
  F -->|"order"| D
  S --> D
```

There is no third zone for a vendor. Birth details exist only in Zone 1, and in Zone 2 transiently when a server-side engine is used, with nothing persisted until an order exists.

## 5. Responsibility matrix

**Legend.** *Owner*: **E** = the in-house engine selected at the P0 gate (one authority per bundle); **A** = Astronomy Engine used as independent oracle or labelled extras (under E2 it is also E's internal position source); **U** = user-supplied; **W** = our application. *Gate*: **S** = may ship in v1 once validation gates pass; **V** = needs independent validation first; **X** = excluded until verified. "E2 algorithm" is what we would implement; "E1 candidate" is the method name seen in VedAstro examples, to be confirmed in source.

| Capability | Output | Owner | Verified API or algorithm | Inputs | Assumptions | Provenance | Gaps | Oracle | Offline | Gate |
|---|---|---|---|---|---|---|---|---|---|---|
| Sun, Moon, 7 planets apparent geocentric ecliptic of date | Longitude, latitude | A (E2: also base of E) | `GeoVector` then `Ecliptic` (ECT); `EclipticGeoMoon`; `SunPosition`. **Not** `EclipticLongitude` (heliocentric) | UTC instant | Apparent, geocentric, true equinox of date, aberration on, UTC as UT1 | engine, version, frame | about 1′ stated | Swiss reference (E2) or AE and almanac anchors (E1/E3) | Yes | S |
| Sidereal convention and ayanamsa | Degrees | E | E2: Lahiri computed from IAU precession in longitude; E1 candidate `AyanamsaDegree` | settings, instant | Lahiri; **default pinned explicitly** | ayanamsa id, degree | vendor default inconsistent | Independent Lahiri reference | E2 yes | S |
| Lagna | Sign, degree | E | E2: `atan2(cos θ, −(sin θ cos ε + tan φ sin ε))` with θ from sidereal time, minus ayanamsa; E1 candidate `HouseSignName(House1)` | instant, lat, lon | Whole-sign | engine, method | degree availability (E1) | Independent formula and Swiss reference | E2 yes | S |
| Rashi, 27 nakshatras and padas | Indices | E | E2: `pada = floor(x·108/360 + 1e-12)`, nakshatra = pada ÷ 4. Plain division is wrong at exact boundaries and multiply-first alone still fails at two of them | sidereal longitude | 13°20′ nakshatras | engine, method | pada method (E1) | Arithmetic oracle | E2 yes | S |
| D1 chart | 9 graha signs and houses | E | whole-sign house from lagna | above | Whole-sign | per field | none | Swiss or AE reference | E2 yes | S |
| Rahu and Ketu | Sign, degree | E | E2: mean node (Meeus, ch. 47); true node needs a lunar perturbation series. **AE `SearchMoonNode` is events, not this** | instant | Ketu opposite Rahu; convention recorded | convention string | tools differ in defaults | Swiss mean and true references | E2 yes | **X until validated for the chosen convention** |
| Retrograde flags | Boolean | E | longitude change over a short interval; node always retrograde | instant | speed-sign definition | per field | none | AE speed sign, Swiss | E2 yes | V |
| D9 (Navamsa) | 9 signs | E | 3°20′ segments with the Parashari start rule; E1 candidate `AllHouseNavamshaSigns` | sidereal longitude | rule variants for odd cases | method | variants | independent arithmetic | E2 yes | V |
| Tithi, Yoga, Karana, Panchang | Indices | E | arithmetic on sidereal Sun and Moon longitudes; E1 candidates `LunarDay`, `Yoga`, `Karana` | instant | End times not requested in v1 | per field | none | arithmetic oracle | E2 yes | V |
| Local sunrise and sunset | Instants | A (extras) | `SearchRiseSet` with `Observer` | date, lat, lon, height | limb and refraction conventions | convention string | definitions differ | published almanac | Yes | V |
| Moon phase and quarters | Angle, events | A (extras) | `MoonPhase`, `SearchMoonQuarter` | UTC | geocentric | engine | none | almanac anchors | Yes | S |
| Vimshottari Dasha | Mahadasha to antardasha dates | E | arithmetic from Moon position in its nakshatra; E1 candidate `DasaAtRange` | instant, range, levels | **year length must be agreed** (365.25 days proposed) | ruleset, year length | conventions vary | astrologer charts plus arithmetic | E2 yes (server-only, ADR-013) | V |
| Mangal Dosha | Verdict | E | rule definitions not read; contested | instant | cancellations vary | n/a | high | astrologer panel | n/a | **X** |
| Ashtakoota or Guna Milan | Score | E | two charts; regional rules differ | two charts | n/a | n/a | high | astrologer panel | n/a | **X** (two-person product) |
| Predictions | Text | n/a | interpretive | n/a | n/a | n/a | not measurable | none | n/a | **X** |
| Compact D1 chart on biodata | Vector SVG page | W | `ChartViewModel`, `ChartSvgRenderer` | `ChartResult` | n/a | bundleId | none | visual regression | Yes | S |
| Full Kundli PDF | Multi-page PDF | W | same pipeline | `ChartResult` and extras | n/a | bundleId | n/a | PDF checks | Yes (from snapshot) | V |

**Not-to-be-confused list.** AE's heliocentric `EclipticLongitude`, J2000-ecliptic outputs, `SearchMoonNode` events and the `master` README all look like ingredients of a chart and are not.

## 6. Engine boundary and data contracts

All of the following are **design artifacts**, not code to commit yet.

### 6.1 Types

```ts
// src/lib/kundli/types.ts  (pure, erasable TypeScript, relative .ts imports)
export type Locale = 'en' | 'hi' | 'mr';
export type Graha = 'sun'|'moon'|'mars'|'mercury'|'jupiter'|'venus'|'saturn'|'rahu'|'ketu';

export type TimePrecision =
  | { kind: 'exact' }
  | { kind: 'approximate'; plusMinusMinutes: number }
  | { kind: 'unknown' };

export interface PlaceRef {
  label: string;                       // display only
  lat: number; lon: number;            // decimal degrees, rounded to 1e-4
  country?: string; elevationM?: number;
  source: 'gazetteer' | 'manual';
  confirmedByUser: true;
}

/** What the user actually said. */
export interface BirthInputExact {
  localDate: string;                   // YYYY-MM-DD
  localTime: string | null;            // HH:mm 24h; null when unknown
  precision: TimePrecision;
  ianaZone: string;                    // e.g. 'Asia/Kolkata'
  clockBasis: 'zone-standard' | 'local-mean-time-declared';
  place: PlaceRef;
}

/** What we derived. Never mixed into the exact block. */
export interface BirthInputInferred {
  utcInstant: string | null;           // ISO 8601; null when time unknown
  utcOffsetMinutes: number | null;     // offset in force at that instant
  tzdataVersion: string;
  dstAmbiguity: 'none' | 'overlap-earlier-chosen';
}

export interface BirthInput {
  exact: BirthInputExact;
  inferred: BirthInputInferred;
  language: Locale;
  notice: { policyVersion: string; acceptedAt: string };   // privacy notice shown before calculation
}

export interface CalculationSettings {
  ayanamsa: 'lahiri';                  // widen only with a validated ruleset
  houseSystem: 'whole-sign';
  nodeConvention: 'mean' | 'true';     // chosen and recorded; default decided by owner (O-2)
  topocentric: false;                  // geocentric chart positions
  rulesetVersion: string;              // e.g. 'kundli-rules-1'
}

export type EngineId =
  | 'inhouse-ts-astronomy-engine'      // E2
  | 'inhouse-vedastro-library'         // E1
  | 'inhouse-swisseph'                 // E3
  | 'user-supplied';

export interface Provenance {
  authority: EngineId;
  engineVersion: string;               // pinned git SHA or semver; never empty
  ephemeris: { source: 'astronomy-engine' | 'swiss-ephemeris' | 'other'; version: string };
  settingsApplied: { ayanamsa: string; ayanamsaDegree?: number; nodeConvention: string };   // manual chart: what the family declared, or 'not stated'
  inputHash: string;
  bundleId: string;
  correlationId: string;
  calculatedAt: string;
  singleAuthority: true;               // every field below came from `authority`
}

export interface GrahaPlacement {
  sign: number;                        // 0 = Aries … 11 = Pisces
  house: number;                       // 1…12, whole-sign from lagna
  degInSign?: number;                  // [0, 30)
  nakshatra?: number; pada?: 1|2|3|4;
  retrograde?: boolean | null;         // null = engine did not state it
}

export type ChartFlag =
  | 'time-unknown' | 'time-approximate' | 'lagna-sensitive' | 'moon-boundary'
  | 'graha-sign-ambiguous' | 'pre-1955-local-clock-note';

export interface ChartResult {
  schema: 'kundli.chart.v1';
  settings: CalculationSettings;
  provenance: Provenance;
  d1: { lagna: { sign: number; degInSign?: number } | null; grahas: Record<Graha, GrahaPlacement> };
  d9?: { signs: Record<Graha, number> };
  panchang?: { tithi: number; yoga: number; karana: number };
  flags: ChartFlag[];
  availability: Record<string, { state: 'available'|'degraded'|'unavailable'|'gated'; reason?: EngineErrorCode }>;
}

export type EngineErrorCode =
  | 'INPUT_INVALID' | 'UNSUPPORTED_FEATURE' | 'ENGINE_TIMEOUT' | 'ENGINE_UNAVAILABLE'
  | 'ENGINE_BAD_OUTPUT' | 'ENGINE_SELF_CHECK_FAILED' | 'CIRCUIT_OPEN' | 'SNAPSHOT_MISMATCH';

export class EngineError extends Error {
  readonly code: EngineErrorCode;
  readonly retryable: boolean;
  readonly correlationId: string;
  constructor(code: EngineErrorCode, retryable: boolean, correlationId: string, safeMessage: string) {
    super(safeMessage);
    this.code = code; this.retryable = retryable; this.correlationId = correlationId;
  }
}
```

### 6.2 Service signatures

```ts
export interface VedicEngine {
  readonly id: EngineId;
  readonly version: string;
  capabilities(): EngineCapabilities;                         // declared AND test-proven, never assumed
  selfCheck(): Promise<void>;                                 // runs canary fixtures at start; throws on mismatch
  calculate(birth: NormalizedBirth, settings: CalculationSettings,
            opts: { want: FeatureId[]; signal: AbortSignal; correlationId: string }): Promise<VedicBundle>;
}

export interface AstronomyAdapter {                           // the only importer of astronomy-engine
  planetsApparentGeocentric(utc: Date, bodies: AstroBody[]): AstronomyPositions;
  moonPhase(utc: Date): { phaseAngleDeg: number };
  riseSet(observer: { lat: number; lon: number; heightM: number }, dayUtc: Date): { rise: string | null; set: string | null };
  meta(): { engine: 'astronomy-engine'; version: string; frame: 'ECT'; aberration: true };
}

export interface KundliOrchestrator {
  calculate(req: CalculateRequest): Promise<Result<ChartResult, EngineError>>;
  /** Recomputes from the submitted birth and settings, compares, and returns the SERVER block.
   *  KundliBlock, FeatureId and the full interface set: kundli-integration-interfaces.md §3. */
  verifyForOrder(submitted: KundliBlock): Promise<Result<KundliBlock, EngineError>>;
}

export interface ComparisonService {                          // diagnostics only; returns a report, never a chart
  compare(bundle: VedicBundle, astro: AstronomyPositions, budgets: FieldBudgets): ComparisonReport;
}

export function buildChartViewModel(chart: ChartResult, style: 'north' | 'south', locale: Locale): ChartViewModel;
export function toCompactKundli(chart: ChartResult): CompactKundli;           // BiodataChartService
export function assembleReport(chart: ChartResult, extras: ReportExtras): ReportModel;   // KundliReportService
export function inputHash(birth: BirthInput, settings: CalculationSettings): string;
export function redact<T>(value: T): T;                       // strips name, place label, time, coordinates
```

`ChartViewModel` is renderer-independent: `{ style, cells: Array<{ id; sign; labels: string[]; box }>, legend, a11yLabel, sourceBundleId }`. The North and South geometry (twelve polygons, label boxes, the South 4 × 4 grid, the label-fit rule) is already specified and numerically checked in the prior spec; this design reuses it unchanged.

### 6.3 JSON examples

**Request** (inputs only; the fixture place is synthetic):

```json
{
  "birth": {
    "exact": {
      "localDate": "1990-06-15", "localTime": "12:00", "precision": { "kind": "exact" },
      "ianaZone": "Asia/Kolkata", "clockBasis": "zone-standard",
      "place": { "label": "Fixture place A", "lat": 19.076, "lon": 72.8777, "source": "gazetteer", "confirmedByUser": true }
    },
    "language": "en",
    "notice": { "policyVersion": "<privacy-notice-version>", "acceptedAt": "<iso-8601>" }
  },
  "settings": { "ayanamsa": "lahiri", "houseSystem": "whole-sign", "nodeConvention": "mean", "topocentric": false, "rulesetVersion": "kundli-rules-1" },
  "want": ["d1", "moon-details"]
}
```

**Response shape.** Every computed value is a placeholder string. This is **not** a calculation result and must not be read as one.

```json
{
  "schema": "kundli.chart.v1",
  "settings": { "ayanamsa": "lahiri", "houseSystem": "whole-sign", "nodeConvention": "<recorded>", "topocentric": false, "rulesetVersion": "kundli-rules-1" },
  "provenance": {
    "authority": "<engine-id-from-P0-gate>", "engineVersion": "<pinned-sha-or-semver>",
    "ephemeris": { "source": "<astronomy-engine|swiss-ephemeris>", "version": "<pinned>" },
    "settingsApplied": { "ayanamsa": "<id>", "ayanamsaDegree": "<degrees>", "nodeConvention": "<applied>" },
    "inputHash": "<sha256>", "bundleId": "<uuid>", "correlationId": "<uuid>",
    "calculatedAt": "<iso-8601>", "singleAuthority": true
  },
  "d1": { "lagna": { "sign": "<0-11>" }, "grahas": { "sun": { "sign": "<0-11>", "house": "<1-12>" } } },
  "flags": [],
  "availability": { "d9": { "state": "gated", "reason": "UNSUPPORTED_FEATURE" } }
}
```

### 6.4 Hashes, versions and reproducibility

- `inputHash = sha256(canonicalJson({ utcInstantMs, latE4, lonE4, precision, settings, rulesetVersion }))`. Latitude and longitude are rounded to 1e-4° (about 11 m) **before** calculation, so the hash and the engine input always agree.
- `engineVersion` is a pinned git SHA or semantic version. `selfCheck()` runs canary fixtures at start and refuses to serve if any fail, which catches a bad deploy.
- **No signature scheme is needed.** The engine is deterministic and local, so the order route **recomputes** from the submitted birth and settings, compares, and stores its **own** result. The client's chart is never trusted or stored. Comparison is on **discrete outputs** (sign, house, nakshatra, pada, flags) plus degrees rounded to 1e-6°, not on bit equality, because trigonometric functions are not guaranteed bit-identical across JavaScript engines (E2 runs in Chromium, WebKit and Node). Fixtures keep clear of boundaries so rounding cannot flip a discrete value, and near-boundary results are flagged.
- **Stored shape.** The order stores `{ birth: BirthInput; chart: ChartResult }`, so a reprint or audit knows exactly what was calculated. There is no schema change: it lives in the existing optional biodata field.
- **Manual charts** (`authority: 'user-supplied'`) have nothing to recompute. They are validated by schema and consistency checks (for example Ketu opposite Rahu) and printed as supplied. For them `engineVersion` is the literal `user-supplied`, `ephemeris` is `{ source: 'other', version: 'n/a' }`, `settingsApplied` records only what the family declared (`'not stated'` when unknown, no `ayanamsaDegree`), and `birth` is absent unless the chart was calculated first and then edited.
- **Reproducible PDFs.** The order stores the server's `ChartResult`; `/print/<token>` renders that snapshot only. A later engine upgrade cannot change a stored chart.
- **When caching is forbidden.** No database or shared-cache storage of birth inputs or results outside `orders.biodata`. An in-process memo keyed by `inputHash` with a TTL of at most 15 minutes is allowed. Anything longer needs explicit approval because it extends retention beyond the 14-day policy.

## 7. Calculation coherence: source-of-truth rules

1. A `ChartResult` has one `authority`; a CI invariant asserts every field's source equals it.
2. Allowed authorities per bundle: `inhouse-ts-astronomy-engine`, `inhouse-vedastro-library`, `inhouse-swisseph`, `user-supplied`. Never two in one bundle.
3. Authority changes are whole-bundle and prospective: new bundles use the new authority; stored snapshots are immutable.
4. `ComparisonService` returns a report. It has no code path that writes a chart field. It runs in CI and an admin-only diagnostic route, not in the user path in v1.
5. Comparison normalises first: reference frame (ECT), apparent versus true, ayanamsa (convert AE tropical to sidereal with the engine's *applied* ayanamsa degree), geocentric versus topocentric, node model, epoch, units. Then it applies per-field budgets.
6. Astronomy-only output shown if the engine fails must be labelled "astronomy facts (not a Kundli)" and must not contain Lagna, houses, nodes or divisional charts.
7. Editing any value of a calculated chart turns it into a `user-supplied` bundle (the birth is kept for display only), so a hand-corrected chart is never presented as engine output.

## 8. Birth-data quality, conventions and regionalisation

- **Required for a time-dependent chart:** date, local time, coordinates. Unknown time: Lagna `null`, grahas whose sign changes during the local day marked `graha-sign-ambiguous`, Moon nakshatra dropped when it changes. Approximate time: evaluate at ±N minutes. Never display a precise-looking Lagna from an unknown time.
- **Time zones:** IANA zone plus the offset in force at the instant, computed by us (accept both `Asia/Kolkata` and `Asia/Calcutta`; some runtimes list the latter). Validate local-to-UTC conversion, nonexistent local times (error), ambiguous local times (earlier instant, flagged), near-midnight date changes and historical clocks. India's wartime clocks come from tzdata. Bombay's own clock (until 1955) and Calcutta's (until 1948) are not modelled, so the editor shows a note for older births and the family decides.
- **Places:** a bundled gazetteer plus manual latitude and longitude, with explicit confirmation, and a clear distinction between display label and coordinates. No external geocoder, so nothing about the place leaves the system.
- **Defaults (ADR-008):** Lahiri; whole-sign houses; geocentric; node convention recorded in `settings`.
- **Time scales and frames:** AE treats UTC as UT1 and derives TT from a delta-T fit; Swiss Ephemeris differs in delta-T by amounts far below the 0.03° field budgets. Tropical outputs are ECT (true equinox of date); sidereal values subtract the ayanamsa. AE's intermediate vectors are J2000 mean equator (EQJ) and only the converted ECT values are used; the ayanamsa has its own reference epoch defined by the Lahiri convention. The chart is geocentric by decision: lunar parallax can move the Moon by nearly 1° if topocentric positions were used, so the audit must confirm what the GitHub code does.
- **Localisation:** `labels.ts` by `DocLocale` for graha, sign and nakshatra names and abbreviations, in pure TypeScript because the print route has no locale prefix; every string passes `unsupportedGlyphs`. Marathi differs from Hindi in some names (for example तूळ versus तुला), so the lists are separate. Native-speaker review is a gate.
- **Boundary behaviour:** flag a Moon within 0.25° of a nakshatra or sign boundary; flag lagna sensitivity by evaluating ±15 minutes when the Lagna degree is within 3.75° of a sign boundary.

## 9. Privacy, security and resilience (detail in ADR-009 and ADR-012)

- **No external calls.** The engine has no outbound network access (sidecar: deny-all egress; E2: no network code of its own), proved by a test. The only requests the calculation flow makes are for same-origin static files (the lazy engine chunk and the place list), and none carries birth data. No third-party geocoder, analytics or API.
- **Where calculation runs.** E2 can run entirely in the browser, keeping "details stay in the browser until an order is created" literally true. E1 and E3 run on our server, so the privacy copy changes to say details are calculated on our server and not stored until an order is placed. A product decision (B-3).
- **Minimisation:** the server sees only what a calculation needs (date, time, offset, coordinates, settings), never the name, place label or photo, which stay out of the calculate request.
- **Logs:** structured, with `redact()`; no names, place labels, exact times or coordinates. A test scans captured logs for fixture values.
- **Abuse control:** rate limits per IP hash and per order token, request body limits, zod validation, a calculation time and size cap.
- **Resilience (proposed, tune after benchmarks):** sidecar call timeout 5 s, one retry on connection errors only, circuit breaker opening after 5 failures in 30 s with a single probe after 30 s. In-process E2 has no network failure mode; a failed chunk load shows retry plus the manual path.
- **Payments and PDFs:** unchanged. A full Kundli report is a new catalogue product on the same order, token and `consumeDownload` path. Report-grade modules (Dasha, Panchang tables, D9 tables) are server-only (ADR-013) so the paid content is not computed free in the browser.

## 10. Capacity model (replaces the per-call cost model)

There are no per-request fees. Cost is compute and operations. Engine invocations per user flow:

| Flow | Invocations | Notes |
|---|---|---|
| Preview (D1, Lagna, Moon details) | 1 | plus up to 2 sensitivity evaluations when Lagna is near a boundary, plus 2 for approximate time |
| Order | 1 | server recompute and compare |
| Print | 0 | stored snapshot |
| Full report | 1 | server-only |
| Matching | out of v1 | |

Because we control the interface, the engine returns one bundle per request, so there is no per-method fan-out. **Measured values are not available yet.** Candidate targets, to be confirmed only after benchmarking on the validation fixtures: E2 in the browser under 200 ms on a mid-range phone; server-side preview excluding network under 1 s at p95; sidecar memory and CPU sized from measurement. No hosting cost is estimated because no verified sizing exists.

## 11. Open questions

Collected in `kundli-implementation-roadmap.md` §6 and in the final report.

## Appendix A: self-review log

Three passes, each scoring 0 to 5 on the eight dimensions in the brief, are recorded in `kundli-implementation-roadmap.md` §7 and summarised in the final report.
