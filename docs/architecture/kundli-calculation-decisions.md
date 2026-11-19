# Kundli calculation: architecture decision records

**Date:** 2026-11-14 **Status of all ADRs:** Proposed, awaiting owner approval
**Context document:** `hybrid-kundli-architecture.md` (v2, all calculation in-house)
**Deciders:** owner (product, privacy), counsel (licensing, privacy), engineering

Conventions: **E1** VedAstro library as an in-house sidecar; **E2** TypeScript engine on Astronomy Engine (AE); **E3** Swiss Ephemeris binding. "The audit" is the P0 review of the GitHub calculation code (architecture §3.4).

---

## ADR-001: Modular monolith in the existing Next.js app

**Status:** Proposed

**Context.** The app is one Next.js server with Postgres, Playwright and no accounts. Calculation is deterministic and local, with no vendor involved.

**Decision.** Add `src/lib/kundli/**` inside the app. A separate deployable exists only if the audit selects E1 or E3, and then only as a **sidecar container** on the same host, not as a service with its own data store.

| Option | Pros | Cons |
|---|---|---|
| Modular monolith (chosen) | Fewest moving parts; shares types, tests and deploy; E2 can also run in the browser | Calculation load shares the Node process (negligible for E2) |
| Standalone compute service | Isolates a .NET or native runtime | Extra deployable, network hop, auth and observability for no current need |

**Consequences.** One repository, one release. If E1 or E3 is chosen, a sidecar is added behind `VedicEngine` and the monolith otherwise stays unchanged.
**Revisit when:** sustained engine CPU contends with PDF rendering, or a second consumer outside this app needs the engine.

---

## ADR-002: In-house engine selection (and why the hosted API is closed)

**Status:** Proposed. **The decision is taken at the P0 gate from the audit.**

**Context.** The owner decided no external API will be used. The hosted VedAstro API was evaluated before that decision and its findings are kept here as the reason the option stays closed:
- birth data would be sent to a third party at preview time; the vendor's own privacy policy and terms could not be found, and searches returned other vendors' policies, which were not attributed to it;
- the free tier is 5 requests per minute and the "unlimited" $1 per month tier and "99.9% SLA" are marketing claims;
- the API key is also accepted in GET URLs; the hosted host is `vedastro.zaishi.net`; the documented ayanamsa default is inconsistent across the project's own pages; method counts disagree (200+, 596, 684, 707).

**Decision.** Calculation sits behind `VedicEngine`. Choose among:

| | E1 VedAstro library sidecar | E2 TypeScript engine on AE | E3 Swiss Ephemeris binding |
|---|---|---|---|
| Coverage now | Broad (Dasha, Panchang, D9, matching exist) | We write the arithmetic | Positions only; rules still ours |
| Licence | MIT code plus the Swiss Ephemeris dual-licence choice | MIT only | the Swiss Ephemeris dual-licence choice |
| Runtime | .NET container | In-process JS, also browser | native or WASM |
| Privacy | server-side preview | can stay in the browser | server-side preview |
| Offline | no | yes | no |
| Main risks | .NET operations; hidden network calls (an older wrapper contacted a server for location data); licence | We own correctness; effort for Dasha and Panchang | licence; binding upkeep |
| Independent oracle | AE and almanac anchors | Swiss Ephemeris fixtures | AE and almanac anchors |

**Default if the audit cannot settle licence and coverage: E2** for the v1 scope (D1, Lagna, Rashi, Nakshatra and Pada, Panchang basics, D9), with Dasha implemented as arithmetic under an agreed year-length convention.

**Update 2026-11-14.** The owner named the code: https://github.com/VedAstro/VedAstro. Interim public-metadata findings (`engine-audit.md`): the NuGet package (2023, net7.0, Google and Blazor dependencies) and the Docker image (over three years old, reported limited) are stale, so E1 means a source build from a pinned commit; the source itself is unread. Recommended: **Plan A**, E2 in production with VedAstro built from pinned source as an offline reference runner; **Plan B**, E1 in production, if the audit and counsel allow. Details: `kundli-integration-interfaces.md` §1.

**Consequences.** Whichever engine wins, the contract, view model, renderer and PDF path are identical. A later engine change replaces the authority for *new* bundles only (ADR-003).
**Action items.** Run the audit (architecture §3.4); record the engine ID, commit and licence verdict; owner and counsel sign off.

---

## ADR-003: One authority per Vedic chart bundle

**Status:** Proposed

**Context.** Different engines use different bases, frames, ayanamsa implementations and node models. Splicing fields produces a chart no engine would produce and no oracle can verify.

**Decision.** A `ChartResult` carries one `Provenance.authority`. Every field comes from it. Authority changes are whole-bundle and prospective; stored snapshots are immutable. `ComparisonService` writes nothing into a chart.

| Option | Pros | Cons |
|---|---|---|
| Single authority per bundle (chosen) | Coherent, verifiable, reproducible | A feature the authority lacks stays gated |
| Field-level splicing across engines | Maximum feature coverage | Mathematically incoherent; unverifiable; rejected |

**Consequences.** A CI invariant asserts every field's source equals the authority. A missing capability is `gated`, never filled from another engine.

---

## ADR-004: Deterministic SVG through the existing Chromium and React pipeline

**Status:** Proposed

**Context.** The repo already prints `/print/<token>` with Playwright from the same React components as the preview, waits for fonts and images, and `npm run proofs` fails on rasterised ornaments. README ADR-004 rejects client-side PDF generation.

**Decision.** Charts are plain SVG React components inside the existing A4 sheet. Standalone reports are multi-page documents in the same pipeline.

| Option | Pros | Cons |
|---|---|---|
| React SVG through existing Chromium print (chosen) | Vector, selectable text, shared with preview, Indic shaping solved, existing gates apply | Constrained to plain shapes |
| Canvas or screenshot embedding | Easy to draw | Raster, soft in print, breaks the `proofs` gate |
| Client-side PDF library | No server render | Rejected earlier; loses selectable text and lets anyone produce the paid PDF |

**Consequences.** The Kundli page must not use `<pattern>`, gradients, filters or masks; `fit` and a Kundli-page check run in all three languages.

---

## ADR-005: No pre-order persistence; recompute at order; snapshot in `orders.biodata`

**Status:** Proposed

**Context.** Retention policy is 14 days after purchase; nothing about a biodata reaches the server before an order is created. The engine is deterministic and local.

**Decision.** Preview results live in the client. At order creation the server **recomputes** from birth and settings, compares with the submitted chart, rejects a mismatch, and stores **its own** result inside `orders.biodata`. The print route reads that snapshot. An in-process memo (TTL at most 15 minutes, memory only) may serve duplicate clicks.

| Option | Pros | Cons |
|---|---|---|
| Recompute at order, store server result (chosen) | No signing keys or replay surface; client never trusted; uses the existing erase path | One extra local computation per order |
| HMAC-signed client snapshot | No recompute | Key management, expiry, replay handling; only needed when computation is expensive or remote |
| Database or Redis cache of results | Fewer recomputes | Extends retention; stores birth data outside `orders.biodata`; **disallowed** without explicit approval |

**Consequences.** `eraseOrder` removes the Kundli with the biodata. A mismatch at order shows "Recalculate" (a stale client bundle after a deploy looks exactly like this). The stored shape is `{ birth, chart }`. Comparison uses discrete outputs plus degrees rounded to 1e-6°, never bit equality, because JavaScript engines may differ in the last bits of trigonometric results. Manual charts (`user-supplied`) are validated by schema and consistency rules only.

---

## ADR-006: One canonical chart view model

**Status:** Proposed

**Context.** The editor preview, the biodata page and the report all draw the same chart.

**Decision.** `ChartResult` goes through `buildChartViewModel` to a renderer-independent `ChartViewModel`; the North and South renderers consume only that. Geometry reuses the prior spec (twelve polygons with label boxes, a 4 × 4 South grid, a label-fit rule with a 11px floor and `+N` overflow marker).

| Option | Pros | Cons |
|---|---|---|
| Single view model (chosen) | One place for sign and house mapping; deterministic tests | A shared abstraction to maintain |
| Separate editor and PDF layouts | Local freedom | Two mappings that can disagree |

**Consequences.** Mapping bugs are caught once, in pure tests that need no browser.

---

## ADR-007: Offline mode

**Status:** Proposed

**Context.** Whether the product works without a network depends on the engine and where it runs.

**Decision.** State exactly what works offline:

| Capability | Offline |
|---|---|
| Manual chart entry and chart drawing | Yes |
| Calculation under E2 in the browser (after the lazy chunk is cached) | Yes |
| Calculation under E1 or E3 | **No** (server-side) |
| Place search from the bundled gazetteer | Yes |
| Payments, paid PDFs | No |

**Consequences.** The UI never offers a calculation mode the chosen engine cannot perform offline. Documentation states this; "offline" is not marketed for E1 or E3.

---

## ADR-008: Default conventions and settings discipline

**Status:** Proposed

**Context.** Lahiri is the Indian-government standard and the proposed default; node convention differs between tools (some default to the true node, others to the mean node); the VedAstro project documents its own ayanamsa default inconsistently.

**Decision.** Lahiri ayanamsa, whole-sign houses, geocentric. The node convention is **chosen and recorded** in `settings`; the default is an owner decision (O-2). Settings are always set explicitly, never left to a default. The applied settings and the applied ayanamsa degree are written to provenance, and `selfCheck()` compares a canary chart against an independent reference at start.

| Option | Pros | Cons |
|---|---|---|
| Explicit settings plus self-check (chosen) | Immune to a changed default | A little more code |
| Trust the engine's defaults | Simplest | Documented to be inconsistent in a candidate source |

**Consequences.** Rahu and Ketu are **not displayed** until validated against an oracle for the chosen convention. Other ayanamsas are added only with a validated ruleset.

---

## ADR-009: Privacy posture

**Status:** Proposed

**Context.** Birth details are sensitive personal data. The README says details stay in the browser until an order exists; `src/app/api/orders/route.ts` calls order creation "the first moment a biodata reaches the server".

**Decision.** No external service ever receives birth data. Where calculation runs is a product choice:

| Choice | Effect on the current promise | Copy change |
|---|---|---|
| E2 in the browser | Unchanged | none |
| E1 or E3 on our server | Details reach our server at preview time, transiently | One line: details are calculated on our server and not stored until you place an order |

The engine has no outbound network access; a test proves it. Logs go through `redact()`. The calculate request carries only date, time, offset, coordinates and settings, never the name, place label or photo. Rate limits and size limits apply. The calculate endpoint is POST-only, and the host's access logs must never record request bodies or query strings that could carry birth data. Counsel confirms obligations (for example under India's DPDP Act, 2023) and the privacy-page wording.

**Consequences.** The earlier third-party consent flow is not needed. The manual path remains a zero-computation option.
**Action items.** Owner decides where calculation runs; counsel reviews copy.

---

## ADR-010: Licensing posture

**Status:** Proposed. **Not legal advice; counsel review required.**

**Context.** Facts (architecture §3): AE is MIT. VedAstro's repository is MIT, and the project states it is powered by Swiss Ephemeris. Swiss Ephemeris is dual-licensed (AGPL or Professional), and the choice must be made before software containing it is distributed and before any public service using it is activated; the AGPL path obliges placing the whole software project under the AGPL or a compatible licence.

**Decision.**
1. E2 (AE only) carries only MIT obligations: keep the notice.
2. E1 or E3 puts *us* in the position of the developer operating a public service with Swiss Ephemeris, so one of two paths must be chosen **before launch**: purchase the Professional License, or accept AGPL for the covered project. Counsel decides the boundary of "the whole software project" for a sidecar called over a local interface.
3. Any code ported from a GitHub project keeps that project's notice.
4. Fixtures generated offline with `pyswisseph` (an AGPL tool) contribute only numbers to the repository. Counsel confirms that this is acceptable; nothing of the tool ships.

| Option | Pros | Cons |
|---|---|---|
| E2 (MIT only) | No Swiss Ephemeris decision | We own the sidereal and rule maths |
| E1/E3 with Professional License | Mature ephemeris and rules | Cost and a signed contract |
| E1/E3 under AGPL | No licence fee | Obligations on the covered project |

**Consequences.** The licence verdict is a gate in P0; nothing is integrated until it is recorded.

---

## ADR-011: Role of Astronomy Engine

**Status:** Proposed

**Context.** AE provides apparent geocentric positions (about 1′), Moon phases and rise and set. It does not provide an ascendant, houses, ayanamsa, a sidereal zodiac or node longitudes. Its `EclipticLongitude` is heliocentric, `SearchMoonNode` returns events, and its `master` README can describe unreleased functions.

**Decision.**
- **Under E2** AE is the astronomical base of the *entire* bundle, so the bundle still has one authority; ascendant, ayanamsa and nodes are our own tested code.
- **Under E1 or E3** AE is the independent oracle and optional labelled astronomy extras (Moon phase, sunrise and sunset). It is never mixed into the bundle.
- All AE access is in one adapter file. Use `GeoVector` then `Ecliptic` for planets, `EclipticGeoMoon` and `SunPosition` for Moon and Sun. Verify every call against the **pinned package's** `.d.ts`.

**Consequences.** AE is useful in every option; the question is only whether it is the base or the referee.

---

## ADR-012: Failure policy

**Status:** Proposed

**Decision.** Never fabricate a chart. In-process E2 has no network failure mode; a failed chunk load shows retry plus the manual path. For a sidecar: timeout 5 s, one retry on connection errors only, circuit breaker (5 failures in 30 s, one probe after 30 s), safe error codes with a correlation id. If an engine fails, the biodata is never blocked and the manual path is offered. Astronomy-only facts may be shown only if labelled "not a Kundli". The report stays unavailable until the engine returns a valid bundle.

| Option | Pros | Cons |
|---|---|---|
| Fail closed with manual fallback (chosen) | Honest; never prints an invented chart | Some users must enter a chart themselves |
| Silent fallback to a second engine | Higher availability | Violates ADR-003 and is unvalidated |

---

## ADR-013: Paywall boundary for report-grade computation

**Status:** Proposed

**Context.** The compact chart appears in a paid biodata and in free previews. The standalone full report (Dasha, Panchang tables, D9) is a paid product. Anything in the browser bundle can be computed for free.

**Decision.** Chart-grade modules (D1, Lagna, Moon details) may be client-capable. Report-grade modules are **server-only** and run after entitlement, using the existing `consumeDownload` path; they are never in a client chunk.

| Option | Pros | Cons |
|---|---|---|
| Server-only report modules (chosen) | Paid content stays paid | Report preview needs a server call |
| Ship everything to the client | One code path | Paid report data is computable free |

**Consequences.** A bundle-content check asserts report-grade modules are absent from client chunks.
