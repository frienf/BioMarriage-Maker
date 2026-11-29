# Kundli 18-Chart Calculation and Template Audit Design

**Date:** 2026-11-29
**Status:** approved design; implementation not started
**Scope:** calculate and render the 18 supplied chart views, then verify them inside every biodata template

## Objective

Extend the existing Kundli system from ten chart kinds to the 18 chart views represented by the supplied reference images:

1. D1 Rāśi / birth chart
2. Chandra Lagna / Moon chart
3. Surya Lagna / Sun chart
4. D2 Horā
5. D3 Drekkāṇa
6. D7 Saptāṃśa
7. D9 Navāṃśa
8. D10 Daśāṃśa
9. D12 Dvādaśāṃśa
10. D16 Ṣoḍaśāṃśa
11. D20 Viṃśāṃśa
12. D24 Caturviṃśāṃśa
13. D27 Saptaviṃśāṃśa
14. D30 Triṃśāṃśa
15. D40 Khavedāṃśa
16. D45 Akṣavedāṃśa
17. D60 Ṣaṣṭyāṃśa
18. Vimśottarī Dasha

Each chart must use calculated data when the requested calculation is validated. A template selection changes presentation only; it must never change placements, dates, or chart authority.

The implementation is split deliberately:

1. **Phase 1 — calculation and chart structure:** establish contracts, rules, validation, provenance, and reusable reference-style chart rendering.
2. **Phase 2 — visual template audit:** render the full chart matrix inside every biodata template and prove that artwork, chart geometry, tables, text, and print bounds do not overlap.

## Reference composition

The supplied images define the chart-page hierarchy, not a background to copy globally:

1. Small reference/example marker when the page is a development fixture.
2. Centered motif or template mark.
3. Centered chart title.
4. Subtitle or “Divisional chart” / “Moon Chart” / “Sun Chart” pill.
5. Large North Indian diamond chart.
6. Compact table containing graha, sign, and house; D1 may include degrees and nakshatra-pada.
7. Calculation-method note.
8. Plain-language astrologer-confirmation disclaimer.

The reference’s cream paper, Celtic border, and Ganesha artwork remain reference composition only. Existing biodata templates retain their own paper, artwork, motif, typography, borders, and color system.

## Calculation authorities and provenance

### Primary implementation authority

The existing TypeScript engine remains the production calculation boundary. It already owns normalized birth input, Lahiri ayanāṃśa, whole-sign houses, mean-node policy, validation, safe errors, and result provenance.

The calculation layer will add a versioned divisional-rules module and a Dasha module without importing presentation code.

### VedAstro comparison source

The local VedAstro audit source is the readable algorithm reference:

- `C:\Users\Admin\Desktop\kundli-audit\VedAstro\Library\Logic\Calculate\Vargas.cs`
- `C:\Users\Admin\Desktop\kundli-audit\VedAstro\Library\Logic\Factory\NorthChartFactory.cs`
- `C:\Users\Admin\Desktop\kundli-audit\VedAstro\Library\Logic\Calculate\VimshottariDasa.cs`
- relevant VedAstro calculation tests under `VedAstro\LibraryTests`

The implementation may reproduce validated rules from these local sources, but the web app must not depend on the audit directory at runtime.

### Jagannatha Hora comparison source

The installed Jagannatha Hora application is available at:

- `C:\Program Files (x86)\Jagannatha Hora\bin\jhora.exe`
- `C:\Program Files (x86)\Jagannatha Hora\bin\swedll32.dll`
- `C:\Program Files (x86)\Jagannatha Hora\jhcore\ephe\`

Jagannatha Hora will be used as a read-only black-box comparison oracle for fixed birth fixtures and exported/calculated values where the application permits. It is not a production dependency, must not be launched by customer requests, and must not be modified.

### Authority policy

Every calculated result records one production authority and its ruleset version. VedAstro and Jagannatha Hora are comparison evidence, not blended calculators. If authorities disagree at a boundary or convention, the result is gated until the convention is explicitly selected and tested; the renderer must show an unavailable/needs-validation state rather than silently choosing a value.

## Supported calculation contract

The public chart contract will expose a stable identifier, display metadata, data status, and calculated placements:

```text
ChartKind
  d1 | chandra | surya
  d2 | d3 | d7 | d9 | d10 | d12 | d16 | d20 | d24
  d27 | d30 | d40 | d45 | d60
  dasha
```

All geometric charts carry:

- Lagna sign and degree where available
- nine graha placements
- sign, whole-sign house, degree-in-sign
- retrograde status where validated
- nakshatra and pada where validated
- calculation settings and flags
- authority and ruleset provenance

The Dasha result carries:

- Vimśottarī sequence
- start/end instants
- year-length convention
- balance-at-birth input
- nested sub-periods required by the reference layout
- current-period marker derived from an explicit reference instant
- authority and ruleset provenance

Development fixtures remain separate from customer data and are marked at the route, props, and rendered page boundaries.

## Divisional calculation design

The implementation will use a single degree-to-varga pipeline:

```text
validated D1 longitude
  -> sign and degree-in-sign
  -> chart-specific division rule/table
  -> derived sidereal sign and degree
  -> whole-sign house from derived Lagna
  -> validated chart view model
```

The division module will encode and test the selected rule for each requested chart. It must make convention differences explicit, particularly for D2, D3, D7, D12, D27, D30, D40, D45, and D60 where schools and software may differ.

The production engine will not accept a divisional result merely because a fixture exists. A chart becomes `available` only after:

1. rule-level unit tests pass;
2. fixed birth fixtures match the selected VedAstro/Hora comparison evidence within declared tolerances;
3. the engine self-check covers boundary degrees and sign transitions;
4. the result passes schema and provenance validation.

## Dasha design

Vimśottarī Dasha uses the validated Moon nakshatra/pada and balance-at-birth calculation. The year-length convention is explicit and carried in the ruleset. The renderer uses:

- horizontal major-period timeline;
- current-period visual treatment that does not rely on color alone;
- period table;
- visible current sub-period line;
- localized dates and labels;
- no geometric chart for timing data.

Malformed, overlapping, reversed, or out-of-parent periods are rejected. Missing Dasha data is unavailable, never fabricated.

## Rendering architecture

```text
normalized birth
  -> production calculation engine
  -> chart result + provenance
  -> chart-kind adapter
  -> shared chart view model
  -> reference-style chart/table renderer
  -> frame-aware page shell
  -> biodata template renderer
```

### Shared chart renderer

All 17 geometric chart views reuse the existing North Indian geometry and deterministic label packing. The chart kind changes data and labels, not geometry. Chandra and Surya derive their reference Lagna from D1. Divisional charts use calculated derived placements.

The renderer must:

- preserve sign numbers and house orientation;
- keep Lagna, Rahu, and Ketu distinguishable without color alone;
- pack crowded cells deterministically;
- keep labels inside cells;
- move detail into the table before shrinking below print readability;
- support English, Hindi, and Marathi labels and digits;
- expose an accessible SVG name and text summary.

### Shared table renderer

The table adapts to the chart’s available fields:

- D1: graha, sign, house, degree, nakshatra-pada;
- divisional charts: chart-specific Lagna label, graha, sign, house;
- Chandra/Surya: reference-lagna-aware headings;
- Dasha: period, start, end, duration.

Tables remain inside the frame’s declared content box and are included in layout-fit calculations.

### Frame-aware shell

The existing template frame remains the outer authority. The shell receives a chart body and table body independently and computes fit from actual body/detail heights. It must:

- keep chart/table clear of artwork and deity/portrait openings;
- preserve the selected template across every chart page;
- keep A4 print bounds;
- preserve existing biodata page renderers;
- fail visibly if a frame cannot fit a chart rather than clipping silently.

## Phase 2 visual audit

After calculation and renderer tests pass, run a single clean development server and render:

```text
every catalogue biodata template
  × every supported document locale or deterministic locale fallback
  × every chart kind
  × print viewport
  × editor/preview viewport
```

The audit records for each render:

- HTTP/render readiness;
- page height and width;
- chart, table, footer, and frame content bounds;
- artwork/deity/portrait bounds;
- overlap and containment results;
- SVG label containment;
- table clipping/overflow;
- accessibility names and hidden decorative artwork policy;
- fixture marker presence only on development proof routes.

Visual evidence includes at least one screenshot per biodata template for D1, one dense divisional chart, and Dasha, while the full matrix is checked through browser geometry assertions. A compact report/contact sheet may be generated; customer routes must never expose fixture values or markers.

## State coverage

Every chart route and template audit covers:

- calculated result available;
- calculation unavailable or gated;
- invalid birth input;
- approximate/unknown birth time;
- locale fallback;
- crowded chart labels;
- long localized labels;
- dense Dasha timeline/table;
- slow calculation/loading;
- engine error;
- print viewport;
- narrow editor viewport.

Errors remain safe and non-sensitive. Birth details and private order data must not enter logs or fixture routes.

## Acceptance criteria

1. The 18 chart identifiers are represented in one shared chart contract.
2. Every requested calculated chart has tested rule logic and provenance.
3. VedAstro source and Jagannatha Hora outputs are used as documented comparison evidence.
4. No customer route displays fixture-only or unvalidated calculated values.
5. All geometric chart kinds use one reusable North Indian renderer.
6. Dasha uses one reusable timeline/table renderer.
7. Each chart preserves the selected biodata template’s frame identity.
8. Every template × supported chart render stays inside A4 and its frame content bounds.
9. No background artwork, deity, border, or portrait opening overlaps chart labels or tables.
10. English, Hindi, and Marathi output is localized without clipping.
11. Accessibility summaries, decorative-image semantics, and non-color status cues remain intact.
12. Existing biodata pages, order privacy behavior, and customer rendering remain unchanged.
13. Unit, contract, engine self-check, browser matrix, fit, lint, typecheck, and production build gates pass.

## Explicit non-goals

- Running Jagannatha Hora or VedAstro for live customer requests.
- Copying the supplied Celtic frame or Ganesha artwork onto unrelated templates.
- Adding astrological interpretations, dosha verdicts, or medical/financial advice.
- Claiming scientific validity.
- Changing customer/order privacy behavior.
- Replacing existing biodata template renderers.
