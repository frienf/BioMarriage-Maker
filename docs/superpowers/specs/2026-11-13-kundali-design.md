# Kundali: a document model, a chart engine and a companion page

> **Status (2026-11-14): superseded in part.** Where this document conflicts with `docs/architecture/` (engine choice, privacy and where calculation runs, order verification, the `kundali` versus `kundli` spelling), the architecture documents win. It remains authoritative for the Phase 1 mechanics: chart geometry and label layout, the document model and price rule, page wiring, and the pixel baseline.

**Date:** 2026-11-13
**Sub-project:** kundali. Outside A–D and the chitra frames. It changes the one thing every layout shares: how an order becomes pages.
**Source:** system-design discussion of 2026-11-13
**Status:** draft, awaiting owner review (open decisions O-1 to O-6)

## Intent

Families attach a janam kundali to a biodata, or want one on its own. Today they
scan or photograph one. This lets them enter or calculate a chart and print it as
a page of the same PDF, in the template's own look, in English, Hindi or Marathi.

Success means:

- every biodata template can carry an optional kundali page, at +₹29;
- North Indian and South Indian charts, drawn as vector, correct for any
  distribution of grahas, including six or more in one house;
- a Calculate path whose sign, nakshatra, pada and lagna match golden fixtures made
  by an independent tool, with honest flags when the answer depends on the minute;
- a biodata **without** a kundali renders pixel-identical to today, at the same
  price, with the same page count;
- birth details never leave the browser before an order is created, and no
  third-party request ever carries them;
- first-load JS of `/en` and `/en/templates` unchanged (±1 kB) and `/en/editor`
  up by at most 8 kB gzipped; the engine and place list load only when the
  Kundali step opens;
- every PDF text selectable, and `npm run proofs` still reports no rasterised
  ornaments.

## Decisions

| Question | Decision |
|---|---|
| Scope of the revamp | Refactor around a document model. No rewrite. An order is a list of pages (`documentPlan`); the kundali is one page type. Payment, paywall, fit, proofs and every existing template keep working and are proven unchanged by a pixel baseline. |
| Placement | A separate trailing page of the same PDF. Not on page 1: devotional centred has 9px spare and Saraswati 2px, and `npm run fit` guards every template. |
| Standalone product | Also sold alone, as catalogue rows with `docKind: 'kundali'`. Built last and cuttable (O-5). |
| Entry | Manual (the family keys in the chart they hold) or Calculated. Editing any value of a calculated chart turns it into a manual chart. |
| Chart styles | North Indian (default) and South Indian. East Indian later. |
| Settings | Lahiri ayanamsa, whole-sign houses, mean node. Stored in `meta`; printed small on the page. |
| Engine | `astronomy-engine` behind one adapter file. The sidereal glue (ayanamsa, ascendant, node) is ours, and is tested against fixtures made by an independent tool, never by the engine itself. |
| Where it runs | The browser, for privacy. The server recomputes only *calculated* charts, to verify them. A mismatch rejects the order. |
| Places | A bundled place list plus manual latitude and longitude. Never a geocoding API. The time zone is an IANA name. |
| Verdicts | None printed. No Manglik, dosha, dasha or matching. Placements only. |
| Storage | The existing `orders.biodata` column. No new table and no `schemaVersion`: every new field is optional, and 14-day retention ends old order shapes. |
| Price | `KUNDALI_ADDON_PAISE = 2900` for the add-on, and the same for a standalone kundali. The charged price is stored on the order and never recomputed, as today. |
| Labels | Chart labels are pure TypeScript keyed by `DocLocale` (the print route has no locale prefix). UI strings live in the messages files. |
| Page look | Devotional: reuse the frame and figure slot, as Ganesh Mangal's page 2 does. Chitra and artwork: plain paper with a thin accent rule in v1. Classic family: plain paper in the template's accent. |

## Open decisions (owner)

| # | Decision | Default used in this spec |
|---|---|---|
| O-1 | Add-on price | ₹29 |
| O-2 | Mean or true lunar node | Mean |
| O-3 | North or South as the default style for Maharashtra families | North |
| O-4 | Dev-time golden fixtures generated with `pyswisseph` (an AGPL tool; only its numeric output is committed, nothing of it ships) | Acceptable |
| O-5 | Build the standalone kundali product (Task 12) or cut it | Build, last |
| O-6 | Place list beyond the hand-checked seed. GeoNames is CC-BY and needs attribution | Seed only |

## Data model

All new fields are optional, so existing drafts in browsers and existing order rows
parse unchanged.

```ts
// src/lib/kundali/types.ts
export const GRAHAS = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'] as const;
export type Graha = (typeof GRAHAS)[number];
export type ChartStyle = 'north' | 'south';
export type Place = { name: string; lat: number; lon: number };      // name <= 60 chars
export type BirthInput = {
  date: string;            // YYYY-MM-DD
  time: string | null;     // HH:mm local, null = unknown
  zone: string;            // IANA, e.g. 'Asia/Kolkata'
  place: Place;
};
export type GrahaPos = {
  sign: number;                    // 0 = Aries … 11 = Pisces
  deg?: number;                    // degrees within the sign, [0, 30)
  retro?: boolean;
  nakshatra?: number;              // 0 = Ashwini … 26 = Revati
  pada?: 1 | 2 | 3 | 4;
  ambiguous?: true;                // calculated with an unknown birth time and the answer changes during the day
};
export type KundaliChart = { lagna: number | null; grahas: Record<Graha, GrahaPos> };
export type KundaliMeta = { engine: string; ayanamsa: 'lahiri'; houses: 'whole-sign'; node: 'mean' };
export type KundaliFlag = 'time-unknown' | 'lagna-sensitive' | 'moon-boundary';
export type Kundali = {
  mode: 'manual' | 'computed';
  style: ChartStyle;
  birth?: BirthInput;              // required when mode === 'computed'
  chart: KundaliChart;
  meta: KundaliMeta;
  flags?: KundaliFlag[];           // shown in the editor, never printed
};
// biodata.ts: kundali: kundaliSchema.optional()
```

- `ketu.sign === (rahu.sign + 6) % 12` always.
- A calculated chart is stored as a **snapshot**, so a reprint never changes when
  the engine is upgraded.
- The birth fields the biodata already holds (date of birth, birth time, birth
  place), if present (Task 0 confirms their names), prefill `BirthInput`; they are
  not asked for twice.

## Document model

```ts
// src/templates/document.ts
export const KUNDALI_ADDON_PAISE = 2900;
export type PageSpec = { kind: 'biodata'; index: number } | { kind: 'kundali' };
export function documentPlan(def: TemplateDef, data: Biodata): PageSpec[];
export function priceFor(def: TemplateDef, data: Biodata): number;
```

- `documentPlan` returns `def.pages` biodata pages, then one `{ kind: 'kundali' }`
  when `data.kundali` is set. A `docKind: 'kundali'` template returns only the
  kundali page.
- `TemplateDef.pages` stays as the *base* count. The total is derived, never stored.
- `priceFor` is the single place the price is decided: catalogue price plus
  `KUNDALI_ADDON_PAISE` when a kundali is attached (a standalone template charges its
  own catalogue price).
- The print routes, `npm run fit`, `npm run proofs` and the e2e page-count check
  iterate `documentPlan` instead of assuming one page.

## Engine (browser, pure TypeScript)

```
local date + time + IANA zone ──► UTC instant            tz.ts
UTC ──► tropical longitude of date, Sun…Saturn           ephemeris.ts  (only file importing astronomy-engine)
tropical − Lahiri ayanamsa ──► sidereal longitude        ayanamsa.ts
mean node (Rahu), Ketu = Rahu + 180°                     nodes.ts
sidereal time + latitude + obliquity ──► ascendant       ascendant.ts
sign / nakshatra / pada                                  nakshatra.ts
assemble, flags, ambiguity                               engine.ts
```

- Ascendant: `λ = atan2(cos θ, −(sin θ · cos ε + tan φ · sin ε))`, with `θ` the local
  sidereal time in degrees (RAMC), `ε` the obliquity, `φ` the latitude. Then subtract
  the ayanamsa.
- Nakshatra spans 13°20′; pada is a quarter of that. The pada index is
  `floor(x · 108 / 360 + 1e-12)`, the nakshatra is that index divided by 4 (rounded
  down), and the pada is its remainder plus 1. Dividing by `360 / 27` is wrong at
  exact boundaries (120° gives 8.999999999999998), and multiplying first is still
  wrong for some boundaries because `(k · 40) / 3` is itself inexact (it fails for
  k = 11 and 22). The 1e-12 nudge, far below any real accuracy, puts every exact
  boundary on its upper side. Do not raise it to 1e-9, which would misplace a point
  1e-9° below a boundary.
- The tropical longitudes must be the **ecliptic of date** (true equinox). A
  J2000-ecliptic longitude is roughly 0.37° off in 2026 and is wrong.
- Retrograde: the sign of the longitude change over a short interval around the
  birth instant. Rahu and Ketu are always retrograde and are not flagged.
- **Sensitivity flags.** Recompute at ±15 minutes: if the lagna sign differs, flag
  `lagna-sensitive`. If the Moon is within 0.25° of a nakshatra or sign boundary, flag
  `moon-boundary`.
- **Unknown birth time.** Lagna is `null`; flag `time-unknown`. Compute each graha at
  local 00:00 and 23:59:59. If its sign differs, mark it `ambiguous`; if the Moon's
  nakshatra differs, drop `nakshatra` and `pada`.
- **Server verification.** `verifyComputed` recomputes from `birth` and compares
  lagna and every graha's sign, nakshatra and pada.

### Golden fixtures

`tests/fixtures/kundali-golden.json`, at least 30 charts, generated offline by
`scripts/fixtures/gen-kundali-golden.py` with `pyswisseph` (Lahiri, mean node,
whole sign, Moshier ephemeris). The generator takes UTC instants itself, uses
Python's `zoneinfo` for the local-time cases, and records the ayanamsa at each
instant. It refuses any fixture with a graha longitude within 0.05° of a sign,
nakshatra or pada boundary, or a lagna within 0.15° of a sign boundary, so an
exact-equality assertion can never fall inside the comparison tolerance. A `boundary: true` fixture instead
places the Moon between 0.05° and 0.25° from a nakshatra boundary, so the
`moon-boundary` flag fires while the assertions stay safe.

| Category | Count | Purpose |
|---|---|---|
| India, 1962–2004, day and night, latitudes 8°–34° | 12 | The main path |
| Local time within 15 minutes of midnight | 4 | Date rollover |
| Mercury, Venus, Mars, Saturn or Jupiter retrograde | 4 | `retro` |
| New York (EDT and EST), London (BST), Dubai, Sydney (AEDT) | 5 | Non-India zones |
| 1930, 1943 (wartime clock), 1946 | 3 | Historical offsets |
| Boundary cases | 3 | The two flags |

Assertions: sign, nakshatra, pada and lagna **equal**; sidereal longitudes within
0.03° (grahas) and 0.12° (lagna); the Lahiri ayanamsa within 0.01°. Tolerances are
never widened to make a failing fixture pass: report the delta and the fixture.

## Chart geometry

Both charts are drawn in a 400 × 400 box and shown at 440px. Everything is plain
`path`, `polygon`, `line`, `rect` and `text`.

**North Indian.** Points: A(0,0) B(400,0) C(400,400) D(0,400); T(200,0) R(400,200)
M(200,400) L(0,200); O(200,200); P1(100,100) P2(300,100) P3(300,300) P4(100,300).
House 1 is fixed at the top and houses run anticlockwise. The sign in house `h` is
`(lagna + h − 1) mod 12`; a graha in sign `s` sits in house `((s − lagna + 12) mod 12) + 1`.

| House | Polygon | Label box `x,y,w,h` | Sign number at |
|---|---|---|---|
| 1 | T, P2, O, P1 | 155, 55, 90, 90 | 200, 168 |
| 2 | A, T, P1 | 56, 6, 88, 38 | 100, 80 |
| 3 | A, P1, L | 6, 56, 38, 88 | 80, 100 |
| 4 | L, P1, O, P4 | 55, 155, 90, 90 | 172, 200 |
| 5 | L, P4, D | 6, 256, 38, 88 | 80, 300 |
| 6 | D, P4, M | 56, 356, 88, 38 | 100, 320 |
| 7 | M, P4, O, P3 | 155, 255, 90, 90 | 200, 232 |
| 8 | M, P3, C | 256, 356, 88, 38 | 300, 320 |
| 9 | C, P3, R | 356, 256, 38, 88 | 320, 300 |
| 10 | R, P3, O, P2 | 255, 155, 90, 90 | 228, 200 |
| 11 | R, P2, B | 356, 56, 38, 88 | 320, 100 |
| 12 | B, P2, T | 256, 6, 88, 38 | 300, 80 |

The label boxes and sign anchors are starting values. The geometry test is the
authority: each box must lie inside its polygon, boxes must not overlap, the
polygon areas must sum to 160 000 (four kites of 20 000 and eight triangles of
10 000), and each sign anchor must lie inside its polygon and outside its box.

**South Indian.** A 4 × 4 grid of 100 × 100 cells; the twelve outer cells are signs and
the centre 2 × 2 is empty. Signs are fixed (index 0 = Aries):

```
row 0:  Pisces(11)  Aries(0)    Taurus(1)   Gemini(2)
row 1:  Aquarius(10)                        Cancer(3)
row 2:  Capricorn(9)                        Leo(4)
row 3:  Sagittarius(8) Scorpio(7) Libra(6)  Virgo(5)
```

Label box per cell: `x = col·100 + 8`, `y = row·100 + 22`, `w = 84`, `h = 70`; the sign number
sits at `(col·100 + 8, row·100 + 16)`. The lagna cell also carries the ascendant
abbreviation as its first label.

**Labels in a cell.** `layoutLabels` packs labels left to right, centred per line. It
estimates a label's width as `0.9 · fontPx` per code point and the line height as
`1.25 · fontPx`, with a gap of `0.3 · fontPx`. It tries 15px down to an 11px floor. If
the labels still do not fit at 11px it shows as many as fit and replaces the last
visible one with `+N`. The planet table always lists every graha, so nothing is lost.
A retrograde graha is shown in parentheses; the legend under the chart says what the
parentheses mean.

## The kundali page

An `<article>` inside `PAGE` (794 × 1123), so overflow is judged exactly like every
other template (`scrollHeight > 1125`). Top to bottom:

1. Title (Kundali / कुंडली), then the person's name, then one line of date, time and place.
2. The chart, 440px square, centred. A North chart with no lagna is not drawn; a note
   says so. A South chart is always drawn.
3. The planet table: Graha, Sign, then Degree, Nakshatra (pada) and Retrograde only
   when at least one graha has them. Rows 28px, text at least 13px. Nine rows.
4. A footer line at 11px: *Calculated · Lahiri ayanamsa · whole-sign houses · mean node*
   for a calculated chart, *As supplied by the family* for a manual one.

Degrees are formatted `12°34′`, in Devanagari numerals for Hindi and Marathi, by the
existing formatter in `rows.ts`.

## Editor

A skippable **Kundali** step with three paths: Skip; Enter chart; Calculate.

- **Enter chart.** North style: pick the lagna sign, then a list of the 12 houses, each
  a 48px button; selecting one opens nine graha toggles. South style: the same list by
  sign. A live chart preview sits beside it, using the page's own chart component.
- **Calculate.** Prefilled from the biodata's date, time and place. A time-unknown
  option. A place picker over the bundled list, with manual latitude and longitude and
  a time-zone picker (`Asia/Kolkata` by default) for births abroad. Results are shown
  with any flags in plain words ("The Moon is close to a nakshatra boundary; please
  confirm with your astrologer").
- For a birth date before 1 April 1955 in `Asia/Kolkata`, the step shows a note: some
  cities kept their own local time then (notably Bombay until 1955 and Calcutta until
  1948), so please check which clock your recorded birth time used. The engine does
  not guess.
- Editing any value of a calculated chart switches it to manual and says: "Edited:
  this chart will be printed as supplied."
- The engine and place list are loaded with a dynamic `import()` and a same-origin
  `fetch` only when this step opens. If that load fails the step shows a retry and the
  manual path still works. The biodata is never blocked.

## Server

- `POST /api/orders` keeps its shape. It validates `kundali` with the same schema and
  `checkKundali`, checks the place name against `unsupportedIn`, runs `verifyComputed`
  for calculated charts, and takes the amount from `priceFor`.
- A calculated chart that does not match its recomputation is rejected with code
  `kundali-stale`. The editor then offers "Recalculate" (this is what a stale cached
  client bundle looks like after a deploy).
- No new endpoints, tables or columns.

## Privacy

- Birth details are computed in the browser. The only requests the Kundali step makes
  are for same-origin static files (its code chunk and the place list). A test
  records every request and fails on any other origin.
- Birth details are never logged. Logs may carry engine version, mode and render
  failures only.
- They are stored only after an order is created and erased with it after 14 days, like
  every other detail.

## Files

| File | Change |
|---|---|
| `src/lib/kundali/types.ts`, `schema.ts`, `validate.ts`, `labels.ts`, `samples.ts` | New. Pure; relative imports with `.ts`. |
| `src/lib/kundali/tz.ts`, `ephemeris.ts`, `ayanamsa.ts`, `nodes.ts`, `ascendant.ts`, `nakshatra.ts`, `engine.ts`, `order-check.ts` | New. The engine. |
| `src/lib/kundali/places.ts`, `load-engine.ts` | New. Place search; the single lazy-load seam. |
| `public/data/kundali/places.v1.json`, `PLACES-SOURCES.md` | New. Hand-checked seed of at least 150 places. |
| `src/lib/biodata.ts` | `kundali: kundaliSchema.optional()`. |
| `src/templates/document.ts` | New. `documentPlan`, `priceFor`, `KUNDALI_ADDON_PAISE`. |
| `src/templates/kundali/geometry.ts` | New. Pure geometry and label layout. |
| `src/templates/kundali/north-chart.tsx`, `south-chart.tsx`, `planet-table.tsx`, `kundali-page.tsx`, `page-theme.ts` | New. |
| `src/templates/devotional.tsx`, `devotional-chrome.tsx` | Extract the frame, figure and invocation as `DevotionalChrome`; no pixel change. |
| `src/templates/render.tsx` | `TemplateSheet` takes an optional `pageSpec`. |
| `src/templates/catalog.ts` | Task 12 only: `docKind`, the `'kundali'` layout and collection, standalone rows. |
| `src/app/print/[token]/page.tsx`, `src/app/print/sample/[slug]/page.tsx` | Render every page of `documentPlan`. |
| `src/app/print/sample-kundali/[variant]/page.tsx` | New. Dev-only fixture route for the checks. |
| `src/components/editor/*` | Kundali step, house list editor, place picker. |
| `src/app/api/orders/route.ts`, `src/lib/orders.ts`, `src/components/review-pay.tsx` | `priceFor`, kundali validation, price breakdown. |
| `src/i18n/messages/{en,hi,mr}.json` | `kundali` namespace and page copy. |
| `scripts/baseline-capture.ts`, `baseline-diff.ts`, `kundali-check.ts`, `kundali-editor-check.ts`, `fit-check.ts`, `proof-sheet.ts`, `e2e-check.ts` | New or extended. |
| `tests/*.test.ts`, `tests/fixtures/*` | New, listed in the plan. |
| `README.md` | Counts, the new checks, a Kundali section. |

## Verification

| Check | Proves |
|---|---|
| `npm test`, `npm run typecheck`, `npm run lint` | Schema, labels, geometry, maths, engine, golden fixtures, price and plan rules. |
| `npm run baseline:diff` | Every existing template, in every language, renders pixel-identical to before the work started. |
| `npm run kundali:check` | The chart page never overflows, no label leaves its cell, no raster elements, the chart has an accessible name; three themes, three languages, three variants. |
| `npm run fit` | Every template with a full biodata still fits, and so does every template with a kundali page appended. |
| `npm run proofs` | The PDF for every template has the right page count (plan length), with and without a kundali, and no rasterised ornaments. |
| `npm run kundali:editor` | Manual and calculated paths work; editing flips to manual; engine failure falls back; no cross-origin request. |
| Build in a scratchpad copy | First-load JS within budget. |
| `npm run e2e` | A paid kundali order renders a PDF with the right page count. Needs Postgres; otherwise recorded as NOT RUN. |
| Owner's test print | The kundali page on inkjet and laser, three templates. |
| Native-speaker review | `labels.ts` and the new messages in Hindi and Marathi. |

## Build order

Each step leaves the site working.

0. Baseline and findings (nothing visible changes).
1. Domain types, schema, validation and labels; the biodata accepts `kundali`.
2. The pure document model and price rule.
3. Chart geometry.
4. The charts, the table and the page, on a dev fixture route.
5. Wire the page into every layout and the print routes.
6. Engine maths.
7. Engine, flags and golden fixtures.
8. Places.
9. The editor step.
10. Server validation and price.
11. Product surface: home, detail, pricing, FAQ, legal summary, copy.
12. Standalone product (cuttable).
13. Hardening and release checks.

## Risks

- **Correctness is the risk, not load.** A wrong chart on a marriage document does real
  harm. Hence independent fixtures, honest flags, and no verdicts.
- **Our own sidereal maths.** The ayanamsa, ascendant and node code is ours. If
  validation shows gaps, or a pandit asks for another ayanamsa or true nodes, swap the
  adapter for Swiss Ephemeris (AGPL or a paid licence: check before shipping).
- **Historical clocks.** India's wartime clocks and short daylight-saving periods are
  handled by the IANA zone data in the runtime. A runtime with old zone data would
  silently be wrong; the 1943 test catches it. What the zone data does **not** model
  is that `Asia/Kolkata` is one clock for all India, while some cities kept their own
  local time (notably Bombay at UTC+4:51 until 1955 and Calcutta at UTC+5:53 until
  1948). A birth time recorded on such a clock is 23 to 39 minutes away from IST, which
  is enough to change the lagna. v1 does not model it: it shows the editor note above
  and leaves the family or their astrologer to say which clock the time used. A
  per-city historical clock is a later decision.
- **Stale client after a deploy.** Handled by `kundali-stale`.
- **Bundle weight.** The 3D showcase cost about 340 kB gzipped. Budgets are measured,
  not assumed.
- **Hindi and Marathi copy.** All names, abbreviations and notes need a native speaker.

## Out of scope

- Dasha, navamsa and other divisional charts, doshas, Manglik verdicts, Ashtakoot matching.
- East Indian chart style, other ayanamsas, true node.
- Accounts, saved charts, a render queue.
- A geocoding service or any third-party astrology API.
- Frame-aware kundali pages for chitra and artwork templates.
