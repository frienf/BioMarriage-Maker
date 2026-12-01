# Reference-Locked Kundali SVG Slice

**Status:** Design approved in conversation; implementation not started  
**Date:** 2026-12-01  
**Scope:** D1, D9, and Vimshottari Dasha

## 1. Goal

Create the first vertical slice of the reference-locked dynamic Kundali SVG system. The slice establishes the shared architecture needed to keep reference-defined layout independent from biodata-template appearance and calculated Kundali data.

The supplied references are structural specifications, not general visual inspiration:

- D1: `reference/Kundli/image_84ea0f55.jpg`
- D9: `reference/Kundli/image_1fc34701.jpg`
- Vimshottari Dasha: `reference/Kundli/image_a2252f5f.jpg`

The remaining 15 chart types are explicitly outside this implementation slice.

## 2. Constraints

- Do not rewrite the application.
- Do not change decorative borders, Ganesha artwork, backgrounds, branding, calculation formulas, payment logic, or unrelated biodata rendering.
- Do not introduce an external astrology/calculation API.
- Use the existing calculated/manual Kundali data source; rendering must not recalculate astronomy.
- Keep feature flags off by default and preserve the manual Kundali path.
- Do not log birth data or send it to third parties.
- Preserve vector SVG, selectable PDF text, keyboard access, and 360px support.
- Do not weaken or rewrite baselines, fixtures, tolerances, or golden masters to hide failures.

## 3. Architecture

### 3.1 Layout layer

`ChartLayoutManifest` stores immutable, normalized reference measurements:

- SVG viewBox and aspect ratio.
- Outer/inner frame geometry.
- North Indian house polygons and line intersections.
- Sign-number anchors.
- Lagna marker anchor.
- Planetary placement regions and preferred grouping policies.
- Text hierarchy and spacing ratios.
- Table schema and relative placement.

Each supported chart in this slice gets its own manifest. D1 and D9 must not share chart-specific anchor or grouping data.

### 3.2 Shared renderer

`NorthIndianSVG` renders the shared North Indian topology from a selected manifest. It owns the chart frame, house polygons, lines, signs, Lagna marker, planetary labels, degrees, and bounded fitting behavior.

The renderer uses `preserveAspectRatio="xMidYMid meet"` and never stretches the chart.

### 3.3 Data layer

`ChartDataAdapter` converts the existing Kundali model into render data:

- ascendant/Lagna,
- house-to-sign assignments,
- planets and degrees,
- retrograde/nakshatra metadata when already available,
- Dasha periods.

It does not calculate or alter astronomical values.

### 3.4 Theme layer

`BiodataThemeAdapter` derives font family, supported weights, text colors, chart strokes, backgrounds, accents, table styling, and Lagna color from the selected existing biodata template.

Theme values must not change normalized layout coordinates, house geometry, fixed anchors, grouping policy, or chart aspect ratio.

### 3.5 Validation layer

`ChartFitValidator` checks polygon containment, label collisions, missing labels, fixed-anchor drift, aspect-ratio preservation, and table bounds. It reports the chart ID, house, and affected labels for failures.

### 3.6 Dasha renderer

`DashaTimelineSVG` remains separate from the North Indian renderer. It renders horizontal period blocks, planetary symbols/abbreviations, boundary ticks, vertical dates, current-period highlighting, and the associated table from calculated Dasha data.

## 4. Data flow and failure behavior

1. Existing calculated or manual Kundali data enters through the current chart model.
2. `ChartDataAdapter` normalizes it for the selected chart.
3. The chart ID selects exactly one layout manifest.
4. The selected biodata template supplies only theme values.
5. The renderer emits vector SVG with aspect-ratio preservation.
6. `ChartFitValidator` runs before the chart is considered renderable.

Failure behavior:

- Missing or invalid data produces an accessible chart error; it never invents values.
- If the preferred grouping does not fit, bounded fallback arrangements from the same manifest may be tried.
- If no valid arrangement exists, rendering fails with a diagnostic rather than clipping, omitting, duplicating, or distorting labels.
- The manual path remains available.
- No birth data is included in logs or outbound calls.

## 5. Reference analysis deliverables

Before production rendering changes, measure each assigned reference individually:

- chart frame bounds and dimensions,
- inner/outer frame spacing,
- aspect ratio,
- house polygons and intersections,
- sign and Lagna anchors,
- planetary label anchors,
- preferred horizontal/vertical grouping,
- typography ratios and baselines,
- internal whitespace,
- table dimensions, columns, headers, and metadata.

Store normalized measurements in permanent D1, D9, and Vimshottari Dasha manifests and corresponding guideline documents. Pin each source filename and SHA-256. Known reference data defects must be documented and corrected only in dynamic data, not copied into production.

## 6. Validation plan

### 6.1 Fixtures

Use separate deterministic fixtures for:

- layout reconstruction,
- validated Kundali data correctness,
- sparse and dense houses,
- mixed horizontal/vertical grouping,
- Lagna and degree rendering,
- collision-prone labels,
- Dasha periods and current-period state.

Reference example data must not be hardcoded as production chart data.

### 6.2 Automated checks

- Exact North Indian topology and line intersections.
- Fixed-anchor deviation at canonical reference size.
- Aspect-ratio preservation.
- Polygon containment.
- No planetary label collisions.
- No missing or duplicated labels.
- Correct dynamic sign-to-house mapping.
- Dasha block widths, ticks, labels, and current-period state.
- Identical normalized geometry across theme variants.
- English, Hindi, Marathi, 360px browser layout, and PDF output.

### 6.3 Browser and PDF evidence

Use Playwright for deterministic screenshots and visual comparisons. Use Chrome DevTools where available for SVG bounding boxes, geometry, font inspection, and overflow checks. Existing baseline checks must prove unrelated templates remain unchanged.

The full 18/18 acceptance gate is not claimed by this slice. D1, D9, and Vimshottari Dasha are reported independently; the other 15 chart types remain pending.

## 7. Deferred work

The remaining 15 reference-specific chart manifests and guidelines are a later slice. No generic placeholder manifests may be presented as complete support for those charts.

## 8. Scope self-review

- No unresolved implementation choice is hidden: the first slice and architecture are explicit.
- Layout, theme, and data responsibilities are separate.
- Dasha is not incorrectly treated as a North Indian chart.
- Reference example data is not a production data source.
- Full 18-chart acceptance is explicitly deferred rather than implied.
