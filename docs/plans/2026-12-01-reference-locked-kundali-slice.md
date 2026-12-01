# Reference-Locked Kundali SVG Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement reference-locked D1, D9, and Vimshottari Dasha SVG rendering while keeping layout, biodata theme, and Kundali data independent.

**Architecture:** Extend the existing Kundli template code with immutable per-chart manifests, a shared North Indian SVG renderer, a data adapter, a theme adapter, and a fit validator. Keep the Dasha renderer separate and integrate through the existing chart page without changing decorative template chrome.

**Tech Stack:** Next.js/React, TypeScript, SVG, Node test runner, Sharp, Playwright/Chromium PDF path already used by the repository.

---

## File map

### Create

- `src/templates/kundli/layout-manifest.ts` — manifest types and D1/D9/Dasha registry.
- `src/templates/kundli/layouts/d1.ts` — measured D1 layout.
- `src/templates/kundli/layouts/d9.ts` — measured D9 layout.
- `src/templates/kundli/layouts/vimshottari-dasha.ts` — measured Dasha timeline layout.
- `src/templates/kundli/chart-data-adapter.ts` — rendering-only normalization of existing chart data.
- `src/templates/kundli/theme-adapter.ts` — conversion from `PageTheme` to renderer theme tokens.
- `src/templates/kundli/chart-fit-validator.ts` — deterministic geometry and fit diagnostics.
- `src/templates/kundli/reference-locked-chart.tsx` — chart selection and validation boundary.
- `docs/kundali/layouts/D1.md` — D1 measurements and acceptance evidence.
- `docs/kundali/layouts/D9.md` — D9 measurements and acceptance evidence.
- `docs/kundali/layouts/VIMSHOTTARI-DASHA.md` — Dasha measurements and acceptance evidence.
- `tests/kundli-reference-layouts.test.ts` — manifest and topology tests.
- `tests/kundli-reference-fit.test.ts` — label fitting, theme invariance, and diagnostics.

### Modify

- `src/templates/kundli/north-chart.tsx` — render from a selected manifest rather than only global `NORTH_CELLS`.
- `src/templates/kundli/dasha-timeline.tsx` — render the reference-locked timeline while preserving the existing unavailable state and accessibility.
- `src/templates/kundli/chart-page.tsx` — integrate the new chart boundary without changing page chrome.
- `src/templates/kundli/kundli-page.tsx` — pass chart ID and adapted data/theme.
- `src/templates/kundli/geometry.ts` — expose reusable polygon/label primitives only where required by manifests.
- `tests/kundli-geometry.test.ts` — retain existing topology coverage and add compatibility assertions if signatures change.

### Verify without modifying

- `reference/Kundli/image_84ea0f55.jpg`
- `reference/Kundli/image_1fc34701.jpg`
- `reference/Kundli/image_a2252f5f.jpg`
- existing template, fit, PDF, and baseline scripts.

## Task sequence

1. Measure and pin the three assigned references.
2. Define manifest contracts and register D1/D9/Dasha.
3. Add failing manifest/topology tests and implement the measured manifests.
4. Add the rendering data adapter.
5. Add the theme adapter.
6. Add validator and bounded placement behavior.
7. Refactor North Indian SVG rendering around the selected manifest.
8. Replace the Dasha visual layout with the separate reference-locked SVG timeline.
9. Integrate through the existing page and Kundli entry points.
10. Add guideline documents and deterministic fixture evidence.
11. Run browser/PDF/baseline verification and review.

## Detailed tasks

### Task 1: Measure and pin the assigned references

**Files:**
- Create: `scripts/kundli-reference-measurements.ts`
- Create: `tests/kundli-reference-measurements.test.ts`
- Read only: the three assigned JPG files under `reference/Kundli/`

- [ ] **Step 1: Write the failing measurement test.** Assert the three exact filenames, 896×1200 source dimensions, and a non-empty measurement record containing chart frame, table bounds, and normalized coordinates.
- [ ] **Step 2: Run the focused test.** Run `npm test -- tests/kundli-reference-measurements.test.ts`; expected: fail because the measurement module does not exist.
- [ ] **Step 3: Implement the smallest measurement script.** Use the repository’s existing `sharp` dependency to read image dimensions and store hand-verified normalized measurements in a typed JSON/TS result. Do not infer measurements from another reference and do not copy example planet data.
- [ ] **Step 4: Run the focused test again.** Expected: pass and print the three pinned filenames.
- [ ] **Step 5: Commit.** `git add scripts/kundli-reference-measurements.ts tests/kundli-reference-measurements.test.ts && git commit -m "test(kundli): pin reference measurements"`.

### Task 2: Define the manifest contract and registry

**Files:**
- Create: `src/templates/kundli/layout-manifest.ts`
- Create: `tests/kundli-reference-layouts.test.ts`

- [ ] **Step 1: Write failing type/registry tests.** Assert chart IDs `d1`, `d9`, and `vimshottari-dasha`; exact assigned filenames; normalized viewBox/aspect ratio; twelve house entries for D1/D9; and separate Dasha timeline metadata.
- [ ] **Step 2: Run the focused test.** Run `npm test -- tests/kundli-reference-layouts.test.ts`; expected: fail because the registry is absent.
- [ ] **Step 3: Implement manifest types.** Define immutable types for viewBox, frame bounds, house polygon, sign anchor, Lagna anchor, placement region, typography ratios, table columns, and Dasha timeline blocks. Make the registry return one manifest by chart ID and reject unknown IDs.
- [ ] **Step 4: Run the focused test.** Expected: pass for registry shape and unknown-ID rejection.
- [ ] **Step 5: Commit.** `git add src/templates/kundli/layout-manifest.ts tests/kundli-reference-layouts.test.ts && git commit -m "feat(kundli): define reference layout manifests"`.

### Task 3: Implement D1 and D9 measured manifests

**Files:**
- Create: `src/templates/kundli/layouts/d1.ts`
- Create: `src/templates/kundli/layouts/d9.ts`
- Modify: `src/templates/kundli/layout-manifest.ts`
- Modify: `tests/kundli-reference-layouts.test.ts`

- [ ] **Step 1: Extend failing tests.** Check the canonical frame bounds, all line endpoints, house polygon containment, distinct D1/D9 source hashes, sign anchors outside label boxes, and the reference-specific grouping policies.
- [ ] **Step 2: Run the focused test.** Expected: fail until the concrete manifests are registered.
- [ ] **Step 3: Implement D1.** Encode measured normalized geometry from `image_84ea0f55.jpg`, including its double frame, bold abbreviations, inline degree hierarchy, Lagna marker, and table columns.
- [ ] **Step 4: Implement D9.** Encode measured normalized geometry from `image_1fc34701.jpg`, including its top-centre Lagna hierarchy, diamond marker, bold abbreviations, and vertical diamond-house grouping.
- [ ] **Step 5: Run the focused test.** Expected: pass with exact topology and manifest-specific assertions.
- [ ] **Step 6: Commit.** `git add src/templates/kundli/layouts src/templates/kundli/layout-manifest.ts tests/kundli-reference-layouts.test.ts && git commit -m "feat(kundli): add D1 and D9 layout manifests"`.

### Task 4: Adapt existing Kundli data for rendering

**Files:**
- Create: `src/templates/kundli/chart-data-adapter.ts`
- Create: `tests/kundli-reference-fit.test.ts`
- Read: `src/lib/kundli/charts/types.ts`, `src/lib/kundli/charts/view-model.ts`, `src/lib/kundli/types.ts`

- [ ] **Step 1: Write failing adapter tests.** Use existing manual, detailed, and stellium samples to assert dynamic sign mapping, house grouping, degrees, retrograde flags, Lagna inclusion, and no mutation of the source model.
- [ ] **Step 2: Run the focused test.** Expected: fail because the adapter is absent.
- [ ] **Step 3: Implement `adaptChartData`.** Accept the existing `ChartViewModel`, locale labels, and chart ID; return immutable render data. Preserve source numeric values and use the existing `grahasByCell`/sign mapping rather than calculating again.
- [ ] **Step 4: Add invalid-data diagnostics.** Return a typed unavailable result when required data is missing; never synthesize signs, planets, degrees, or Dasha periods.
- [ ] **Step 5: Run the focused test.** Expected: pass for all three locales and invalid-input behavior.
- [ ] **Step 6: Commit.** `git add src/templates/kundli/chart-data-adapter.ts tests/kundli-reference-fit.test.ts && git commit -m "feat(kundli): adapt chart data for reference rendering"`.

### Task 5: Add the biodata theme adapter

**Files:**
- Create: `src/templates/kundli/theme-adapter.ts`
- Modify: `tests/kundli-reference-fit.test.ts`
- Read: `src/templates/kundli/page-theme.ts`

- [ ] **Step 1: Write failing theme invariance tests.** Feed at least two existing `PageTheme` values into D1 and assert that theme output changes only appearance tokens, never viewBox, polygons, sign anchors, placement regions, or table proportions.
- [ ] **Step 2: Run the focused test.** Expected: fail because the adapter is absent.
- [ ] **Step 3: Implement `adaptBiodataTheme`.** Map existing head/body fonts, ink, accent, rule, paper, and weights into renderer tokens. Do not add a reference-gold fallback or theme-specific geometry.
- [ ] **Step 4: Run the focused test.** Expected: pass with byte-equal normalized layout projections across themes.
- [ ] **Step 5: Commit.** `git add src/templates/kundli/theme-adapter.ts tests/kundli-reference-fit.test.ts && git commit -m "feat(kundli): adapt template themes for charts"`.

### Task 6: Add fit validation and bounded placement

**Files:**
- Create: `src/templates/kundli/chart-fit-validator.ts`
- Modify: `src/templates/kundli/layout-manifest.ts`
- Modify: `tests/kundli-reference-fit.test.ts`

- [ ] **Step 1: Write failing validator tests.** Cover polygon boundary violations, sign/label overlap, label/label overlap, missing planets, fixed-anchor drift, invalid aspect ratio, and an accepted dense-but-fitting D1/D9 fixture.
- [ ] **Step 2: Run the focused test.** Expected: fail because validator functions are absent.
- [ ] **Step 3: Implement deterministic diagnostics.** Validate measured text boxes against the manifest region and house polygon, returning `{ ok, diagnostics }` with chart ID, house, labels, and reason. Use conservative text-width estimates already used by `geometry.ts`; do not hide overflow by truncating labels.
- [ ] **Step 4: Implement bounded fallback order.** Each placement region may list its reference-preferred arrangement followed by explicit alternatives such as vertical stack or compact horizontal row. Try only those alternatives inside the same region.
- [ ] **Step 5: Run the focused test.** Expected: pass and reject every invalid fixture without omitting a planet.
- [ ] **Step 6: Commit.** `git add src/templates/kundli/chart-fit-validator.ts src/templates/kundli/layout-manifest.ts tests/kundli-reference-fit.test.ts && git commit -m "feat(kundli): validate reference chart fitting"`.

### Task 7: Refactor North Indian SVG around manifests

**Files:**
- Create: `src/templates/kundli/reference-locked-chart.tsx`
- Modify: `src/templates/kundli/north-chart.tsx`
- Modify: `src/templates/kundli/geometry.ts`
- Modify: `tests/kundli-geometry.test.ts`

- [ ] **Step 1: Write failing renderer assertions.** Render D1 and D9 with deterministic fixtures and assert `viewBox`, `preserveAspectRatio`, twelve polygons, sign anchors, Lagna marker, all planet labels, degree annotations, and no raster/image nodes.
- [ ] **Step 2: Run focused tests.** Run `npm test -- tests/kundli-geometry.test.ts tests/kundli-reference-fit.test.ts`; expected: fail for the new manifest-driven assertions.
- [ ] **Step 3: Implement `ReferenceLockedChart`.** Select the manifest by chart ID, adapt data/theme, render the shared SVG, and return an accessible unavailable state when adaptation or validation fails.
- [ ] **Step 4: Update `NorthChart`.** Preserve its public props where possible, delegate D1/D9 North rendering to `ReferenceLockedChart`, and keep existing Chandra/Surya behavior unchanged unless the current chart ID explicitly selects the new manifest.
- [ ] **Step 5: Run focused tests.** Expected: pass with old geometry tests and new manifest tests.
- [ ] **Step 6: Commit.** `git add src/templates/kundli/reference-locked-chart.tsx src/templates/kundli/north-chart.tsx src/templates/kundli/geometry.ts tests/kundli-geometry.test.ts && git commit -m "feat(kundli): render North charts from manifests"`.

### Task 8: Implement the reference-locked Dasha timeline

**Files:**
- Create: `src/templates/kundli/layouts/vimshottari-dasha.ts`
- Modify: `src/templates/kundli/layout-manifest.ts`
- Modify: `src/templates/kundli/dasha-timeline.tsx`
- Modify: `tests/kundli-dasha.test.ts`

- [ ] **Step 1: Write failing timeline tests.** Assert exact reference source mapping, horizontal block order, proportional widths from actual durations, boundary ticks, date labels, current-period marker, associated table columns, unavailable behavior, and no North Indian polygon dependency.
- [ ] **Step 2: Run the focused test.** Expected: fail for the new SVG structure and manifest metadata.
- [ ] **Step 3: Implement the Dasha manifest.** Record normalized timeline bounds, block label anchors, tick positions, table proportions, and typography ratios from `image_a2252f5f.jpg`.
- [ ] **Step 4: Implement `DashaTimelineSVG`.** Use actual `buildDashaTimelineModel(periods)` output; calculate widths from durations, clamp only within the measured timeline bounds, and preserve accessible labels and current-period highlighting.
- [ ] **Step 5: Keep the existing no-data behavior.** If periods are unavailable, render the current localized unavailable message rather than an empty SVG.
- [ ] **Step 6: Run focused tests.** Expected: pass for period order, widths, labels, current state, and table output.
- [ ] **Step 7: Commit.** `git add src/templates/kundli/layouts/vimshottari-dasha.ts src/templates/kundli/layout-manifest.ts src/templates/kundli/dasha-timeline.tsx tests/kundli-dasha.test.ts && git commit -m "feat(kundli): add reference-locked Dasha timeline"`.

### Task 9: Integrate without changing template chrome

**Files:**
- Modify: `src/templates/kundli/chart-page.tsx`
- Modify: `src/templates/kundli/kundli-page.tsx`
- Modify: `src/templates/kundli/chart-layout.ts`
- Modify: `src/app/print/sample-kundli/[variant]/page.tsx` only if the existing fixture route needs chart-ID selection

- [ ] **Step 1: Write failing integration assertions.** Render D1/D9 through the existing page entry point and assert chart ID selection, existing template frame/theme presence, no decorative DOM changes, and no chart stretch at 360px.
- [ ] **Step 2: Run focused integration tests.** Expected: fail until the page passes chart ID and adapted values.
- [ ] **Step 3: Thread chart ID/data/theme through existing props.** Do not create per-template SVG implementations or alter devotional/artwork chrome.
- [ ] **Step 4: Preserve existing page-fit calculations.** Only the chart body’s internal SVG changes; do not silently compress the chart below readable dimensions. Return the existing fit/overflow signal if a content region cannot accommodate it.
- [ ] **Step 5: Run focused integration tests.** Expected: pass for current templates, locales, and 360px.
- [ ] **Step 6: Commit.** `git add src/templates/kundli/chart-page.tsx src/templates/kundli/kundli-page.tsx src/templates/kundli/chart-layout.ts && git commit -m "feat(kundli): integrate reference charts into existing pages"`.

### Task 10: Document the measured layouts and fixture evidence

**Files:**
- Create: `docs/kundali/layouts/D1.md`
- Create: `docs/kundali/layouts/D9.md`
- Create: `docs/kundali/layouts/VIMSHOTTARI-DASHA.md`
- Modify: `tests/kundli-reference-measurements.test.ts`
- Modify: `tests/kundli-reference-layouts.test.ts`

- [ ] **Step 1: Write documentation completeness tests.** Assert each document names its assigned source, records dimensions, normalized coordinates, geometry, anchors, grouping, typography, table schema, immutable/theme/data properties, known defects, screenshot paths, and acceptance results.
- [ ] **Step 2: Run the focused test.** Expected: fail while the documents are absent.
- [ ] **Step 3: Write D1 documentation.** Include the measured double-frame chart, D1-specific degree hierarchy, Lagna marker, table structure, and any corrected example-data defects.
- [ ] **Step 4: Write D9 documentation.** Include its independent measured anchors, top-centre Lagna hierarchy, vertical diamond grouping, table structure, and known reference defects.
- [ ] **Step 5: Write Dasha documentation.** Include the separate timeline geometry, duration scaling, tick/date placement, current-period treatment, and table structure.
- [ ] **Step 6: Run the focused test.** Expected: pass with no generic placeholder sections.
- [ ] **Step 7: Commit.** `git add docs/kundali/layouts tests/kundli-reference-measurements.test.ts tests/kundli-reference-layouts.test.ts && git commit -m "docs(kundli): document measured reference layouts"`.

### Task 11: Run visual, PDF, and regression verification

**Files:**
- Modify only if a verified defect is found: the focused renderer/test/documentation files above.
- Evidence: repository-approved screenshot/PDF output locations; do not alter source references or baselines to make tests pass.

- [ ] **Step 1: Run static checks.** Run `npm test`, `npm run typecheck`, and `npm run lint`; expected: all pass.
- [ ] **Step 2: Run Kundli fit and frame checks.** Run the existing Kundli fit/frame commands and the new focused tests; expected: D1/D9/Dasha pass and existing chart behavior remains green.
- [ ] **Step 3: Start the approved local app path.** Use the repository’s existing dev/fixture command, without building in place while the dev server is running.
- [ ] **Step 4: Capture browser evidence.** Use Playwright at desktop and 360px widths for D1, D9, Dasha, and at least two existing biodata themes. Record screenshots and console errors.
- [ ] **Step 5: Inspect SVG runtime geometry.** Use available browser inspection to verify rendered bounding boxes, aspect ratio, font loading, clipping, and overflow.
- [ ] **Step 6: Verify PDF output.** Render the same fixtures through the existing Chromium/PDF path and check selectable text, vector SVG presence, page count, clipping, and chart fit.
- [ ] **Step 7: Run unchanged-template regression.** Run baseline/diff checks and confirm no Kundli-absent template pixels changed.
- [ ] **Step 8: Fix only reproducible defects.** Add or update a regression test first, make the smallest fix, and rerun the affected checks.
- [ ] **Step 9: Commit verification fixes separately.** Run `git add src/templates/kundli tests docs/kundali/layouts` and commit with `git commit -m "fix(kundli): close reference rendering verification gaps"`.

## Final review gate

- [ ] Confirm only D1, D9, and Vimshottari Dasha are claimed as implemented.
- [ ] Confirm the three assigned filenames and hashes are pinned.
- [ ] Confirm no calculation engine or payment behavior changed.
- [ ] Confirm no birth data appears in logs or outbound requests.
- [ ] Confirm no planet is omitted, duplicated, clipped, or placed outside its manifest region.
- [ ] Confirm theme variants preserve normalized geometry.
- [ ] Confirm browser and PDF evidence exists for the supported slice.
- [ ] Run `git diff HEAD~1 --stat` and inspect the complete diff before reporting completion.
