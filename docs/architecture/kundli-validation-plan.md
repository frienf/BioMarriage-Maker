# Kundli validation plan

**Created:** 2026-11-14 **Updated:** 2026-11-20 **Status:** proposed
**Context:** `hybrid-kundli-architecture.md` (v2, all calculation in-house) and `kundli-calculation-decisions.md`

## 1. Principles

1. **Truth comes from oracles, never from the engine under test.** A test that compares the engine to itself proves nothing.
2. **Oracle independence is explicit** (§3). If the engine and the oracle share an ephemeris, that test row is marked non-independent and cannot count toward a release gate.
3. **No tolerance fitting.** Budgets are set per field with reasoning (§4) before running. A failing fixture is reported with its delta; neither the expected value nor the budget is changed to make it pass.
4. **Characterisation is not validation.** Recording what the GitHub code outputs today (a golden master) detects *change*, not correctness, and is labelled that way.
5. **Normalise before comparing:** frame (true ecliptic of date), apparent versus true, ayanamsa (the engine's applied degree), geocentric versus topocentric, node model, epoch, units.

## 2. Fixtures

All fixtures are **synthetic and reproducible**. Rows give *inputs only*; expected values come from the oracles in §3 and are generated and committed under `tests/fixtures/`, never typed by hand. Place coordinates are inputs and are cross-checked against a second source (tolerance 0.05°) before first use.

| ID | Purpose | Local date | Local time | Place (lat, lon) | IANA zone | Precision |
|---|---|---|---|---|---|---|
| KF-01 | India baseline, daytime | 1990-06-15 | 12:00 | 19.0760, 72.8777 | Asia/Kolkata | exact |
| KF-02 | India night | 1988-11-03 | 22:40 | 18.5204, 73.8567 | Asia/Kolkata | exact |
| KF-03 | North India winter morning | 1975-01-26 | 06:15 | 28.6139, 77.2090 | Asia/Kolkata | exact |
| KF-04 | East India | 1982-08-09 | 17:05 | 22.5726, 88.3639 | Asia/Kolkata | exact |
| KF-05 | Low latitude | 1995-03-21 | 03:30 | 8.5241, 76.9366 | Asia/Kolkata | exact |
| KF-06 | High latitude India | 2001-12-02 | 09:45 | 34.1526, 77.5771 | Asia/Kolkata | exact |
| KF-07 | Western longitude edge of India | 1999-09-09 | 10:10 | 26.9157, 70.9083 | Asia/Kolkata | exact |
| KF-08 | Eastern longitude edge (large gap between IST and local solar time) | 1986-04-14 | 05:20 | 26.1445, 91.7362 | Asia/Kolkata | exact |
| KF-09 | Island territory | 2005-07-07 | 14:30 | 11.6234, 92.7265 | Asia/Kolkata | exact |
| KF-10 | Near midnight, before | 1992-02-10 | 23:58 | 21.1458, 79.0882 | Asia/Kolkata | exact |
| KF-11 | Near midnight, after | 1992-02-11 | 00:02 | 21.1458, 79.0882 | Asia/Kolkata | exact |
| KF-12 | Leap day, 2000 | 2000-02-29 | 08:15 | 13.0827, 80.2707 | Asia/Kolkata | exact |
| KF-13 | Leap day, 2024 | 2024-02-29 | 19:45 | 12.9716, 77.5946 | Asia/Kolkata | exact |
| KF-14 | Century non-leap boundary (date handling and historical offset) | 1900-03-01 | 06:00 | 22.5726, 88.3639 | Asia/Kolkata | exact |
| KF-15 | Wartime clock (UTC+6:30 per tzdata; to be confirmed against the runtime) | 1943-06-15 | 12:00 | 19.0760, 72.8777 | Asia/Kolkata | exact |
| KF-16 | Pre-1955 Bombay local clock (UTC+4:51) versus IST: measures the lagna shift | 1950-06-15 | 09:30 | 19.0760, 72.8777 | Asia/Kolkata | exact, note flag expected |
| KF-17 | DST gap: nonexistent local time, expect `INPUT_INVALID` | 2021-03-14 | 02:30 | 40.7128, -74.0060 | America/New_York | exact |
| KF-18 | DST overlap: ambiguous local time, earlier instant, flagged | 2021-11-07 | 01:30 | 40.7128, -74.0060 | America/New_York | exact |
| KF-19 | Summer time, northern hemisphere | 2019-07-20 | 15:20 | 51.5074, -0.1278 | Europe/London | exact |
| KF-20 | Summer time, southern hemisphere | 2022-01-15 | 11:00 | -33.8688, 151.2093 | Australia/Sydney | exact |
| KF-21 | Longitude boundary: east of the antimeridian | 2013-06-15 | 07:30 | -18.1248, 178.4501 | Pacific/Fiji | exact |
| KF-22 | Odd offset (UTC+5:45) | 2003-10-10 | 18:50 | 27.7172, 85.3240 | Asia/Kathmandu | exact |
| KF-23 | Gulf, non-India fixed offset | 2008-12-12 | 21:05 | 25.2048, 55.2708 | Asia/Dubai | exact |
| KF-24 | Approximate time | 1996-05-20 | 14:30 | 17.3850, 78.4867 | Asia/Kolkata | ±30 min |
| KF-25 | Unknown time | 1994-09-18 | none | 16.7050, 74.2433 | Asia/Kolkata | unknown |

**Generated fixtures** (a selection script emits instants, using the oracle, and commits them; each is exact-time and in India unless stated):

| ID | Selection rule | Count |
|---|---|---|
| KG-01 to KG-04 | Moon between 0.05° and 0.25° from a **nakshatra** boundary (the `moon-boundary` flag must fire; assertions stay safe) | 4 |
| KG-05 to KG-06 | Moon between 0.05° and 0.25° from a **sign** boundary | 2 |
| KG-07 | A graha between 0.05° and 0.25° from a **pada** boundary | 1 |
| KG-08 to KG-11 | Mercury, Venus, Mars, Saturn within two days of a station (retrograde flag edge) | 4 |
| KG-12 to KG-13 | Lagna 0.15° to 3.75° from a sign boundary (`lagna-sensitive` must fire) | 2 |
| KG-14 | A Lagna at least 5° from any boundary (flag must **not** fire) | 1 |

That is 25 named plus 14 generated fixtures, above the minimum of 20 with at least 5 edge cases.

## 3. Oracles and independence

| Field family | Oracle | Independent of E1 or E3 (Swiss Ephemeris base)? | Independent of E2 (AE base)? |
|---|---|---|---|
| Planet longitudes | Astronomy Engine (`GeoVector` then `Ecliptic`) | **Yes** | No (same base) |
| Planet longitudes | Swiss Ephemeris via `pyswisseph` (offline, numbers only) | No (same base) | **Yes** |
| Equinox, solstice, new-moon anchors (published almanac instants) | Almanac | Yes | Yes |
| Lagna | Independent formula in the test harness plus whichever of the first two rows is independent | Yes if AE sidereal time is used | Yes if Swiss is used |
| Ayanamsa degree | Independent Lahiri function and published reference values | Yes | Yes |
| Local-to-UTC | Python `zoneinfo` (separate tz database) | Yes | Yes |
| D9, Panchang, nakshatra, pada, Dasha arithmetic | Independent arithmetic from *reference* longitudes, written separately from the engine | Yes | Yes |
| Rule outputs (Dasha convention, D9 variants) | Astrologer-supplied charts (target 10 or more, with printouts and stated settings) | Yes | Yes |
| Positions and rule outputs, **reference, not truth** (Plan A) | VedAstro reference runner built from a pinned commit and run offline | n/a (it is the engine under Plan B) | Yes for positions (Swiss base); its rules are one interpretation, judged against the astrologer charts |
| Mangal Dosha, matching | not validated in v1 (gated) | n/a | n/a |

A row counts toward a release gate only when its cell for the selected engine says Yes. The Swiss-based oracle rows are used only if counsel accepts ADR-010 item 4.

### Requested JHora reference

The owner requested Jagannatha Hora charts as the compatibility reference on
2026-11-20. Record the exact JHora version and calculation settings with every
reference export. JHora exposes multiple planetary models, node/position
choices, varga variants and Dasha-year models; its official version 8.0 release
notes say the Drik path used Swiss Ephemeris 2.02.01 / JPL DE431. Therefore,
JHora results are the owner's requested reference for matching conventions
and chart outputs, but its Drik planetary positions are not an independent
ephemeris oracle for a PySwisseph engine, despite version/data-set differences.
Keep JHora exports outside ordinary logs and do not commit birth-identifying
inputs. Compare whole-sign results from Rasi-sign placements, not a Bhava/Chalit
chart. Independent astronomy and separately implemented D9/Dasha arithmetic
remain required.

#### Static binary inspection constraints

The 2026-11-20 Phase 0 inspection of the selected JHora installer payload
found that `jhora.exe` imports and statically references calculation,
ayanamsa, sidereal-mode, house and Julian-date functions in the bundled
`swedll32.dll`. This supports using JHora as a compatibility reference, but
does not make its Swiss-backed positions independent of a Swiss-backed
candidate. This pass did not establish the installer's exact JHora release or
build.

The static trace did **not** recover the selected sidereal-mode value, prove
that it is Lahiri, identify the effective ephemeris path/files, or observe a
calculation. No JHora process or chart engine was run and no chart comparison
was performed. Accordingly:

- Treat JHora position rows as **non-independent** for a Swiss-based engine
  unless a distinct calculation path is demonstrated with evidence.
- For any future, separately approved comparison, record the exact JHora
  build and owner-selected settings for planetary model, ayanamsa, node,
  apparent/true, geocentric/topocentric, house/Bhava display, varga and Dasha
  year model. Imports alone do not establish those settings or defaults.
- Record ephemeris/data selection and the displayed ayanamsa with each
  owner-provided reference export. Static inspection did not determine which
  files or environment values a run would use.
- Keep owner-provided charts and identifying inputs outside repository logs.
  This plan does not authorize obtaining or running JHora, sending birth data,
  selecting an engine, or starting Phase 1.

## 4. Per-field accuracy budgets

| Field | Budget | Reasoning |
|---|---|---|
| Local-to-UTC instant | 0 s | Pure data lookup; any difference is a bug |
| Planet sidereal longitude (all 7) | ≤ 0.03° | AE states about 1′ (0.017°); Swiss is far tighter; margin for ayanamsa and frame handling |
| Moon sidereal longitude | ≤ 0.03° | Same; the Moon moves 0.55° per hour, so 1 minute of time error is 0.009° |
| Ayanamsa degree | ≤ 0.01° | Implementations of the same ayanamsa differ by far less; larger means a different ayanamsa |
| Lagna longitude | ≤ 0.12° | About 29 seconds of time at 1° per 4 minutes; covers obliquity and sidereal-time differences |
| Sign, nakshatra, pada, house, retrograde flag, tithi, yoga, karana | exact | Discrete; fixtures keep 0.05° (grahas) and 0.15° (lagna) clear of boundaries so exactness is fair |
| D9 signs | exact | Derived arithmetic from the reference longitude |
| Dasha dates | ≤ 1 day, under the agreed year length | Year-length conventions differ by days over a long period; the convention is fixed in the ruleset |
| Sunrise and sunset (extras only) | ≤ 2 min | Limb and refraction conventions |

## 5. Test layers

1. **Unit and maths** (`node:test`, erasable TypeScript): angle normalisation; UTC parsing and offset; zodiac indexing; nakshatra and pada at every boundary (the 27 exact boundary values, plus the one just below each) against the epsilon form; sign and house mapping for every lagna; D1 to D9 placement; Rahu and Ketu opposition; North and South geometry (areas sum to 160 000; label boxes inside polygons; no overlaps; sign anchors); label layout with the stellium and 9-in-one-cell cases.
2. **Fixture comparison.** Run every fixture through the engine; compare with oracles under §4; write a discrepancy report per field and fixture (below). Failures are shown, never absorbed.
3. **Characterisation** of the GitHub code before any change: record its outputs on all fixtures as a golden master used only to detect regressions.
4. **Bundle coherence.** A test asserts `singleAuthority` and that no field carries a source other than `authority`; a negative test builds a mixed bundle and expects rejection.
5. **Engine contract.** For a sidecar: protocol tests with a stub covering timeouts, malformed output, missing fields, extra fields, an unavailable process and a changed schema version. For E2: the `VedicEngine` interface tests are the same suite.
6. **Self-check.** `selfCheck()` canary fixtures run at start; a deliberately wrong canary must stop startup.
7. **Visual regression.** North and South charts and the compact biodata page in English, Hindi and Marathi (including the crowded-house sample and a long place name); A4 PDFs per language; text selectable; no raster images (the existing `proofs` rule); no overflow (`fit` extended with a Kundli-page pass).
8. **Accessibility and responsive.** Chart `svg` has an accessible name listing each graha and sign; a real table carries the same data; keyboard-only operation of the entry step; the 12-house control works at 360 px width with 44 px targets.
9. **Privacy and security.** The engine makes no network request (egress-deny test; a request recorder in the browser for E2 asserts that only same-origin static files are fetched and none carries birth data); logs captured from a run contain no fixture name, label, time or coordinate; the calculate endpoint enforces rate and size limits; report modules are absent from client chunks (ADR-013).
10. **Authorization and payments.** A report cannot be downloaded without a paid order; the allowance is consumed exactly once per download; the print route refuses unpaid tokens; erasing an order removes the Kundli snapshot.
11. **Determinism.** On one platform, identical input and settings give identical `ChartResult`, hashes and PDF bytes (excluding timestamps) with versions pinned; run twice and compare. Across runtimes (Node, Chromium and WebKit through Playwright), discrete outputs must be identical and degrees equal to 1e-6°, since JavaScript engines may differ in the last bits of trigonometric results.
12. **Order verification.** Submitting a tampered chart is rejected with `SNAPSHOT_MISMATCH`; an honest chart is accepted and the **server's** result is stored.

### Discrepancy report format

For each fixture and field: `fixture, field, engine value, oracle value, delta, budget, pass or fail, oracle independence (yes or no), normalisations applied`. A summary lists the largest delta per field family. The report is regenerated on every run and committed only as a summary.

## 6. Acceptance and release gates

| Gate | Criterion |
|---|---|
| G1 provenance | 100% of results carry engine, version, ephemeris, settings and `singleAuthority` |
| G2 coherence | 0 mixed-authority bundles in CI and in a replay of every fixture |
| G3 boundaries | 0 sign, nakshatra, pada or lagna errors on fixtures counted toward gates; every boundary fixture raises the right flag |
| G4 budgets | Every field within its §4 budget on every gate-eligible fixture |
| G5 independence | Every gate-eligible comparison uses an oracle marked independent for the selected engine |
| G6 privacy | No external network request from the engine; no birth data in logs; privacy copy approved |
| G7 licensing | Verdict recorded for every dependency and for Swiss Ephemeris if used; counsel sign-off |
| G8 payments | 100% of critical purchase and authorization tests pass |
| G9 languages | Charts and pages render correctly in English, Hindi and Marathi; native review complete |
| G10 gating | Every capability without a verified engine path (Mangal Dosha, matching, predictions, Rahu and Ketu until validated) is feature-gated and cannot be shown |
| G11 existing product | `npm run baseline:diff` shows every existing template unchanged; price and page count of a biodata without a Kundli unchanged |
| G12 determinism | Repeat-run equality for every fixture |

## 7. Performance and capacity measurement

Report **observed** values separately from targets. Candidate targets (not commitments): E2 in the browser under 200 ms on a mid-range phone; server-side preview excluding network under 1 s at p95; PDF generation measured separately.

Protocol: run all fixtures 200 times each across three time windows; record p50, p95 and p99, peak memory and CPU; for a sidecar also record cold start and time to `selfCheck()`; for E2 also record chunk size (gzipped), parse time on a throttled mobile profile, and first-load budget impact on `/en`, `/en/templates` and `/en/editor` (build in a scratchpad copy, never in place while the dev server is running). Use the measurements to size the sidecar and set final targets.

## 8. Reference-data tasks that need the owner

1. Provide 10 or more charts from the owner's astrologer with printouts and the settings used (ayanamsa, node, house system, Dasha year length).
2. Decide whether `pyswisseph` is acceptable for generating oracle numbers (ADR-010 item 4); if not, rely on AE for E1 and E3, and on astrologer charts and almanac anchors for E2.
3. Approve the node convention (O-2) and the Dasha year-length convention.
