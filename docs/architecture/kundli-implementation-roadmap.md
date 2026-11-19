# Kundli implementation roadmap

**Date:** 2026-11-14 **Status:** proposed; **nothing here starts until the owner approves the architecture**
**Context:** `hybrid-kundli-architecture.md` (v2, all calculation in-house), `kundli-calculation-decisions.md`, `kundli-validation-plan.md`, `engine-audit.md` (interim VedAstro findings), `kundli-integration-interfaces.md` (integration modes and interfaces)
**Labels:** effort **S** (about a day), **M** (a few days), **L** (a week or more); risk **L**, **M**, **H**.
**All file paths are provisional.** They come from the repository snapshot and must be re-verified in P0-1.

## 1. Approvals and prerequisites

Required before code:

1. Owner approves the architecture and answers the questions in §6 (those marked **gate** block a phase).
2. P0-2 (GitHub code audit) and P0-3 (licence verdicts) are complete and the engine is chosen (P0-5).
3. A repository checkout is available for P0-1.

**Dependency policy.** No dependency is installed in this design phase. P1 adds none. P2 with E2 adds exactly one npm package, `astronomy-engine`, installed with an exact version that is at least 14 days old. E1 adds a container, not an npm package. Any other addition needs approval.

**Blocker map.** B-1 and B-4 are resolved by P0-2; B-2 by P0-3; B-3 by P0-4; B-5 by P0-1; B-6 by P3-4.

## 2. Phase overview

```mermaid
flowchart LR
  P0["P0 Preflight and approvals"] --> P1["P1 Foundations: manual Kundli, no engine"]
  P0 --> P2["P2 Engine integration"]
  P1 --> P2
  P2 --> P3["P3 Validation and oracles"]
  P3 --> P4["P4 Standalone Kundli Maker and report"]
  P1 -.-> P4
  P4 --> P5["P5 Deferred, each needs approval"]
```

P3 starts alongside P2 (fixtures and oracles do not need the engine). Computed charts do not reach users until the P3 gates G1 to G5 pass. The manual Kundli (P1) can ship earlier because it involves no calculation.

## 3. Phases and tasks

### P0: Preflight and approvals (no code)

| ID | Task | Files or output | Effort | Risk | Exit criterion |
|---|---|---|---|---|---|
| P0-1 | Re-audit the real checkout: `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`, skills, `package.json`, `biodata.ts`, `rows.ts`, `render.tsx`, editor, `orders` schema, fonts, hosting | `docs/architecture/as-is-findings.md` | S | L | Every UNVERIFIED item in architecture §2.3 answered |
| P0-2 | Audit the VedAstro source (https://github.com/VedAstro/VedAstro) with the procedure in `engine-audit.md` §5; interim public-metadata findings are already recorded | `docs/architecture/engine-audit-findings.md` | M | **H** | Licence, ephemeris source, runtime, network calls, conventions, coverage and tests recorded |
| P0-3 | Licence verdicts: dependency scan; Swiss Ephemeris path if used; counsel review of ADR-010 | counsel memo | M | **H** | Written verdict per dependency |
| P0-4 | Owner decisions in §6 marked **gate** | decision record | S | M | Signed |
| P0-5 | Engine gate: choose E1, E2 or E3 (default E2) | ADR-002 updated to Accepted | S | M | Engine ID and pinned commit recorded |
| P0-6 | Pixel baseline of every existing template, with `baseline` and `baseline:diff` scripts | `scripts/baseline-*.ts`, `proofs/baseline/` | S | L | Deterministic baseline proven |

### P1: Foundations without any engine (ships a manual Kundli page)

| ID | Task | Files (provisional) | Effort | Risk | Exit criterion |
|---|---|---|---|---|---|
| P1-1 | Canonical types, zod schema, validation, labels, samples; optional `kundli` biodata field | `src/lib/kundli/domain/{types,schema,validate,labels,samples,hash,redact,errors}.ts`, `src/lib/biodata.ts` | S | L | Schema and label tests pass; labels pass `unsupportedGlyphs` |
| P1-2 | Document model and price rule | `src/templates/document.ts` | S | L | `documentPlan` and `priceFor` tests pass |
| P1-3 | Chart geometry and `ChartViewModel` | `src/templates/kundli/{geometry,view-model}.ts` | M | M | Geometry tests pass (areas, boxes, overlaps, mapping, label fit) |
| P1-4 | North and South SVG renderers, planet table, page, page theme, dev fixture route, `kundli:check` | `src/templates/kundli/*.tsx`, `src/app/print/sample-kundli/[variant]/page.tsx` | M | M | No overflow in en, hi, mr; no raster; accessible name |
| P1-5 | Wire the page into every layout and the print routes; extract the devotional chrome | `src/templates/render.tsx`, `devotional.tsx`, `devotional-chrome.tsx`, `src/app/print/**`, `scripts/{fit-check,proof-sheet}.ts` | L | **M** | `baseline:diff` shows every existing template unchanged |
| P1-6 | Manual entry step (12-house list with live preview) and i18n | `src/components/editor/{kundli-step,house-list-editor}.tsx`, `src/i18n/messages/*.json` | M | M | Manual path works; keyboard and 360 px checks pass |
| P1-7 | Order route validation and price add-on | `src/app/api/orders/route.ts`, `src/lib/orders.ts`, `src/components/review-pay.tsx` | S | M | Priced correctly; erased with the order |

**Exit:** a manual Kundli prints in all three languages, with no change to existing templates, prices or page counts. Reuses prior-plan Tasks 0 to 5 and 9 (manual part) to 10.

### P2: Engine integration (after P0-5)

| ID | Task | Files (provisional) | Effort | Risk | Exit criterion |
|---|---|---|---|---|---|
| P2-1 | `VedicEngine` interface, orchestrator, `EngineError`, `inputHash`, `redact` | `src/lib/kundli/engine/contract.ts`, `src/lib/kundli/server/orchestrator.ts` | M | M | Contract tests pass |
| P2-2 | Engine implementation. **E2:** time-zone conversion, AE adapter (verify every call against the pinned `.d.ts`), ayanamsa, nodes, ascendant, nakshatra, assembly. **E1/E3:** sidecar packaging, client, egress deny, protocol tests | `src/lib/kundli/engine/**` (E2) or `services/engine-sidecar/**` (E1/E3) | **L** | **H** | Unit and maths tests pass; self-check passes |
| P2-3 | `selfCheck()` canary fixtures and engine version pinning | `src/lib/kundli/engine/self-check.ts` | S | M | A wrong canary stops startup |
| P2-4 | Calculate delivery: lazy browser chunk (E2) or `POST /api/kundli/calculate` with rate and size limits (E1/E3) | `src/lib/kundli/client/load-engine.ts`, `src/app/api/kundli/calculate/route.ts` | M | M | Budgets hold (below) |
| P2-5 | Calculate step: place picker over the bundled gazetteer, time zone, flags in plain words, pre-1955 note | `src/components/editor/{place-picker,kundli-calculate}.tsx`, `src/lib/kundli/client/places.ts`, `public/data/kundli/places.v1.json` | M | M | Flags shown; engine failure falls back to manual |
| P2-6 | Order verification: recompute, compare discrete outputs, store the server result | `src/app/api/orders/route.ts`, `src/lib/kundli/orchestrator.ts` | M | M | Tampered chart rejected; honest chart stored |

**Acceptance budgets (carried from the prior plan):** first-load JS of `/en` and `/en/templates` within ±1 kB of baseline; `/en/editor` up by at most 8 kB gzipped; the engine and place list load only when the step opens. Reuses prior-plan Tasks 6 to 9 (computed part) to 10.

### P3: Validation and oracles (parallel with P2)

| ID | Task | Files | Effort | Risk | Exit criterion |
|---|---|---|---|---|---|
| P3-1 | Generate fixtures and oracle outputs (selection script for generated fixtures); under Plan A also build the VedAstro reference runner from a pinned commit (`kundli-integration-interfaces.md` §3.5) | `scripts/fixtures/**`, `scripts/kundli-reference/**`, `tests/fixtures/**` | L | M | 25 named plus 14 generated fixtures committed |
| P3-2 | `AstronomyAdapter` and `ComparisonService` (diagnostics) | `src/lib/kundli/astronomy/adapter.ts`, `src/lib/kundli/server/compare.ts` | M | L | Discrepancy report generated |
| P3-3 | Gates G1 to G5 and G12 wired into CI | `tests/kundli-*.test.ts`, `scripts/kundli-gates.ts` | M | M | Gates green on every gate-eligible fixture |
| P3-4 | Astrologer reference intake (10 or more charts) and agreed conventions | `tests/fixtures/astrologer/**` | M | **H** | Reference set accepted by the owner |
| P3-5 | Benchmarks and capacity sizing (validation plan §7) | `docs/architecture/benchmarks.md` | S | L | Observed values recorded; targets finalised |

**Critical path note:** Rahu and Ketu stay gated until validated for the chosen convention (G10). Manual charts may include nodes as entered.

### P4: Standalone Kundli Maker and paid report

| ID | Task | Files (provisional) | Effort | Risk | Exit criterion |
|---|---|---|---|---|---|
| P4-1 | Catalogue rows, `docKind`, standalone landing and reduced editor | `src/templates/catalog.ts`, `src/app/[locale]/kundli/**`, editor | M | M | Standalone order works end to end |
| P4-2 | Report-grade modules, **server-only** (Dasha under the agreed year length, Panchang tables, D9 tables), each enabled only after its P3 gate | `src/lib/kundli/engine/ts-report/**` | **L** | **H** | No report module in any client chunk |
| P4-3 | Report PDF template and entitlement through the existing `consumeDownload` path | `src/app/print/kundli/[token]/page.tsx`, `src/lib/orders.ts` | M | M | Unpaid token refused; allowance exact |
| P4-4 | Product copy: home, detail, pricing, FAQ, legal summary, privacy wording per ADR-009; a plain statement that placements are calculated and should be confirmed with an astrologer, with no claim of scientific validity | messages and pages | M | M | Native review complete (G9); counsel sign-off |

### P5: Deferred (each requires separate approval)

Ashtakoota matching (two-person product), dosha verdicts (astrologer panel and agreed rules), other ayanamsas, true node, East Indian style, a second in-house engine as an alternative authority (whole-bundle only), frame-aware Kundli pages for chitra and artwork templates, an external geocoder (would need its own privacy review).

## 4. File-level map (provisional)

| Concern | Existing (snapshot) | New |
|---|---|---|
| Biodata schema | `src/lib/biodata.ts` | optional `kundli` block `{ birth, chart }` |
| Domain | none | `src/lib/kundli/**` |
| Templates | `src/templates/render.tsx`, `devotional*.tsx`, `catalog.ts` | `src/templates/kundli/**`, `src/templates/document.ts` |
| Routes | `src/app/api/orders/route.ts`, `src/app/print/**` | `src/app/api/kundli/calculate/route.ts`, `src/app/[locale]/kundli/**`, `src/app/print/kundli/**` |
| Editor | `src/components/editor/*` | `kundli-step.tsx`, `house-list-editor.tsx`, `place-picker.tsx` |
| Data | `public/` | `public/data/kundli/places.v1.json` |
| Tests and scripts | `tests/*`, `scripts/*` | `tests/kundli-*.test.ts`, `tests/fixtures/**`, `scripts/kundli-*.ts` |

The prior plan (`docs/superpowers/plans/2026-11-13-kundali.md`) used the spelling `kundali` in paths and identifiers. This design uses `kundli`; pick one before P1 (question Q-10).

## 5. Rollback and feature flags

- **Flags:** `KUNDLI_ENABLED` (all UI), `KUNDLI_ENGINE` (`off`, `ts`, `sidecar`), `KUNDLI_REPORT_ENABLED`. Setting `KUNDLI_ENGINE=off` is a kill switch: calculation stops, the manual path and every printed snapshot still work.
- **Data:** the new block is optional, so there is no migration and old orders are unaffected. Orders are erased after 14 days, which bounds exposure to any engine bug.
- **PDFs:** print renders stored snapshots and never runs an engine, so an engine rollback cannot change a paid document.
- **Engine bug after launch:** bump the engine version, correct new bundles, and consider notifying affected orders (identifiable from `engineVersion` in the snapshot).
- **Per phase:** each phase is behind a flag and gated by `baseline:diff`; reverting means flipping the flag and deploying the previous build. P1-5 (layout wiring) is the only step that touches existing rendering, hence its baseline gate.
- **Abuse:** the calculate endpoint is unauthenticated CPU work (server variants). If abused, add stricter limits or a challenge; the browser engine (E2) has no server cost.

## 6. Open questions requiring your approval (**gate** = blocks a phase)

| # | Question | Gate |
|---|---|---|
| Q-1 | **Answered:** the code is https://github.com/VedAstro/VedAstro. Still needed: the commit to pin, and your confirmation that this (not a private fork) is the code to use | P0-2 |
| Q-2 | Should preview calculation run in the browser (keeps the "stays in the browser" promise; needs E2) or on our server (needs a one-line privacy copy change)? | **P0-4** |
| Q-3 | If the code uses Swiss Ephemeris: AGPL for the covered project, or a Professional License? | **P0-3** |
| Q-4 | Default node convention, mean or true (O-2)? | P2 |
| Q-5 | Dasha year-length convention (proposed 365.25 days)? | P4-2 |
| Q-6 | Default chart style for Maharashtra families, North or South (O-3)? | P1-4 |
| Q-7 | Add-on price and standalone price (O-1)? | P1-7 |
| Q-8 | Is `pyswisseph` acceptable for generating oracle numbers? | P3-1 |
| Q-9 | Can you supply 10 or more astrologer charts, with settings, as the reference set? | **P3-4** |
| Q-10 | Spelling and namespace: `kundli` or `kundali`? | P1-1 |
| Q-11 | Does the production host allow a sidecar container and Chromium, and what are its memory limits? | P0-1, E1/E3 only |
| Q-12 | Scope of the standalone v1: which report sections (D1, D9, Panchang, Dasha)? Matching and dosha are excluded. | P4 |
| Q-13 | Counsel: privacy wording, India's DPDP Act obligations, the AGPL boundary for a sidecar | P0-3 |
| Q-14 | Who performs native review of Hindi and Marathi terms? | G9 |
| Q-15 | Place list: hand-checked seed only, or a larger source (GeoNames needs attribution)? | P2-5 |
| Q-16 | Plan A (TypeScript engine in production, VedAstro as offline reference) or Plan B (VedAstro in production)? (`kundli-integration-interfaces.md` §1) | **P0-5** |
| Q-17 | Counsel: is internal, non-distributed CI use of Swiss Ephemeris through the reference runner acceptable? | P3-1 |
| Q-18 | Supported birth-year range: 1900 to present (proposed)? Earlier or later births are manual-only | P2-5 |
| Q-19 | Compute paid report extras on first download (proposed) or at payment confirmation? | P4-3 |
| Q-20 | Plan B only: which .NET runtime builds the wrapper, who maintains it, and does hosting allow the container? | P0-5 |

## 7. Self-review log

Scores are 0 to 5. A 5 would need checkable evidence, which the design phase cannot produce for most dimensions, so none is scored 5. Dimensions: **EB** engine boundaries, **CC** calculation consistency, **FR** fit with the real repository, **PS** privacy and security, **LC** licensing clarity, **TT** testability, **CH** cost and hosting viability, **MM** maintainability.

| Pass | EB | CC | FR | PS | LC | TT | CH | MM |
|---|---|---|---|---|---|---|---|---|
| 1 (first read of all four documents) | 4 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| 2 (after pass-1 corrections) | 4 | 4 | 3 | 4 | 3 | 4 | 3 | 4 |
| 3 (final) | 4 | 4 | 3 | 4 | 3 | 4 | 3 | 4 |

**Pass 1: gaps found and corrected**
- The stored order shape did not include the birth inputs needed to recompute; it is now `{ birth, chart }` (architecture §6.4).
- Manual charts had no validation rule; they are validated by schema and consistency checks only (architecture §6.4, ADR-005).
- Editing a calculated chart could leave it labelled as engine output; it now becomes `user-supplied` (architecture §7 rule 7).
- "No network" ignored the same-origin chunk and place-list fetches; the claim is now "no request carries birth data" (architecture §9, validation layer 9).
- The role of `ComparisonService` at runtime was ambiguous; it runs in CI and an admin route only.

**Pass 2: gaps found and corrected**
- The orders flow compared client and server charts without saying how; it now compares discrete outputs and degrees rounded to 1e-6°, not bit equality, because trigonometric results can differ in the last bits across JavaScript engines (ADR-005, validation layer 11).
- Host access logs were not addressed; the calculate endpoint is POST-only and logs must not record bodies (ADR-009).
- The runtime time-zone list may name `Asia/Calcutta`; both names are accepted (architecture §8).
- Epoch and topocentric handling were thin; AE's J2000 intermediate and the up-to-1° lunar parallax difference are now stated (architecture §8).

**Pass 3: remaining gaps (not closable at design time)**
- **FR 3:** the repository was not open. P0-1 re-audits every UNVERIFIED item and may change file paths.
- **LC 3:** the licence of the GitHub code, the Swiss Ephemeris path and the legal boundary of a sidecar are unresolved and need counsel.
- **CH 3:** no benchmark or hosting sizing exists. Targets are candidates only (validation plan §7).
- **EB 4 and CC 4:** the AE calls come from the master README; they must be checked against the pinned package's `.d.ts` (P2-2). The GitHub code's conventions are unknown until P0-2.
- **TT 4:** there is no trusted Vedic reference dataset until the astrologer charts arrive (P3-4), so Dasha, D9 and Panchang gates cannot yet be passed.
- **PS 4:** the privacy copy and DPDP obligations need counsel.

The third pass found no further *design* gap that more design work can close; the rest depend on the audit, counsel and data you hold.
