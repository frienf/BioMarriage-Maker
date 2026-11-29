# Frame-Aware Kundli Charts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render the ten supplied Kundli chart layouts inside every existing biodata template frame without changing chart data when the template changes.

**Architecture:** Keep calculation data separate from presentation. Add a chart-kind/view-model layer, one shared geometric chart renderer, one Dasha timeline renderer, and one frame-aware page shell. Existing template definitions remain the source of paper, artwork, typography, borders, colors, and motifs.

**Tech Stack:** Next.js 15, React, TypeScript, SVG, Zod, Node test runner, existing template catalogue and print routes.

---

## File responsibility map

### Create

- `src/lib/kundli/charts/types.ts` — chart kinds, view-model and availability types.
- `src/lib/kundli/charts/view-model.ts` — D1/Chandra/Surya selection and future-chart fallback logic.
- `src/lib/kundli/charts/fixtures.ts` — clearly marked visual fixtures for the ten reference layouts.
- `src/templates/kundli/chart-page.tsx` — shared chart shell and chart-kind dispatch.
- `src/templates/kundli/dasha-timeline.tsx` — Dasha visual body.
- `tests/kundli-chart-view-model.test.ts` — chart-kind and data-isolation tests.
- `tests/kundli-document-plan.test.ts` — ten-page plan tests.

### Modify

- `src/lib/kundli/types.ts` and `src/lib/kundli/schema.ts` — optional report data contract.
- `src/lib/kundli/labels.ts` — titles, pills, Dasha labels, and disclaimer copy.
- `src/templates/document.ts` — chart-specific `PageSpec` entries.
- `src/templates/render.tsx` — pass chart kind and frame artwork to Kundli pages.
- `src/templates/kundli/page-theme.ts` — add explicit artwork/frame presentation data.
- `src/templates/kundli/kundli-page.tsx` — use the shared shell and selected frame.
- `src/templates/kundli/north-chart.tsx` — consume chart view models and reference styling.
- `src/templates/kundli/south-chart.tsx` — preserve the alternate orientation with the same view model.
- `src/templates/kundli/planet-table.tsx` — two-column reference table and unavailable state.
- `src/app/print/sample/[slug]/page.tsx` — expose all ten fixture pages for visual proofing.
- `tests/page-theme.test.ts` and `tests/kundli-geometry.test.ts` — frame and geometry regressions.

### Do not modify

- Existing biodata template components unless a frame prop must be threaded through.
- Calculation engine code until divisional and Dasha rules have their own approved data tests.
- Existing customer/order privacy behavior.

---

## Task sequence

- [x] Task 1: Add chart-kind and view-model contracts.
- [x] Task 2: Add safe report-data schema and visual fixtures.
- [x] Task 3: Add chart-specific page specs and ten-page proof routing.
- [x] Task 4: Make the Kundli page shell frame-aware.
- [x] Task 5: Implement the shared reference chart body and two-column table.
- [x] Task 6: Implement the Dasha timeline body.
- [x] Task 7: Add localized chart labels and accessibility summaries.
- [ ] Task 8: Verify every catalogue frame and print layout.
- [ ] Task 9: Run the complete verification gate and review the diff.

## Task 1: Add chart-kind and view-model contracts

**Files:**
- Create: `src/lib/kundli/charts/types.ts`
- Create: `src/lib/kundli/charts/view-model.ts`
- Create: `tests/kundli-chart-view-model.test.ts`
- Read: `src/lib/kundli/types.ts`, `src/templates/kundli/geometry.ts`

- [ ] **Step 1: Write failing contract tests.** Cover the exact ten IDs, D1 retaining the stored Lagna, Chandra using the Moon sign as reference Lagna, Surya using the Sun sign, and unavailable future charts never inventing customer placements.

```ts
assert.deepEqual(CHART_KINDS, ['d1', 'chandra', 'surya', 'd2', 'd3', 'd4', 'd7', 'd9', 'd10', 'dasha']);
assert.equal(buildChartViewModel(SAMPLE_DETAILED, 'chandra').referenceLagna, SAMPLE_DETAILED.chart.grahas.moon.sign);
assert.equal(buildChartViewModel(SAMPLE_DETAILED, 'd10').status, 'unavailable');
```

- [ ] **Step 2: Run the focused test and confirm it fails** with missing chart-kind exports.

```bash
npm test -- --test-name-pattern="chart view model"
```

- [ ] **Step 3: Implement the smallest contracts.** Define `ChartKind`, `ChartViewModel`, `ChartAvailability`, and `buildChartViewModel(kundli, kind, fixture?)`. D1 uses `chart.lagna`; Chandra and Surya use the corresponding stored graha sign; D2–D10 and Dasha return `unavailable` unless validated report data or an explicit development fixture is supplied.

- [ ] **Step 4: Run the focused test and commit.**

```bash
npm test -- --test-name-pattern="chart view model"
git add src/lib/kundli/charts tests/kundli-chart-view-model.test.ts
git commit -m "feat(kundli): add chart kind view models"
```

## Task 2: Add safe report-data schema and visual fixtures

**Files:**
- Modify: `src/lib/kundli/types.ts`
- Modify: `src/lib/kundli/schema.ts`
- Create: `src/lib/kundli/charts/fixtures.ts`
- Modify: `tests/kundli-schema.test.ts`

- [ ] **Step 1: Add a non-authoritative optional report shape.** Store only validated chart snapshots and Dasha rows. Keep `Kundli.chart` as the authoritative D1 field; report data is optional and never required for existing orders.

```ts
// ChartKind comes from src/lib/kundli/charts/types.ts (Task 1).
export type KundliReport = {
  charts?: Partial<Record<Exclude<ChartKind, 'd1' | 'chandra' | 'surya' | 'dasha'>, KundliChart>>;
  dasha?: DashaPeriod[];
};
```

- [ ] **Step 2: Write schema tests** proving old D1/manual payloads still parse, malformed report charts fail, and report data does not make `birth` optional for computed mode.

- [ ] **Step 3: Add `fixtures.ts`** using the example values from `docs/design/kundli/chart-reference-data.md`. Mark every fixture with `status: 'fixture'`; never merge fixtures into a customer `Kundli`.

- [ ] **Step 4: Run schema and view-model tests, then commit.**

```bash
npm test -- --test-name-pattern="kundli schema|chart view model"
git add src/lib/kundli/types.ts src/lib/kundli/schema.ts src/lib/kundli/charts/fixtures.ts tests/kundli-schema.test.ts
git commit -m "feat(kundli): add optional report chart data"
```

## Task 3: Add chart-specific page specs and ten-page proof routing

**Files:**
- Modify: `src/templates/document.ts`
- Modify: `src/templates/render.tsx`
- Modify: `src/app/print/sample/[slug]/page.tsx`
- Create: `tests/kundli-document-plan.test.ts`

- [ ] **Step 1: Write failing page-plan tests.** Assert that a Kundli-enabled sample plan contains one `kundli` entry per `CHART_KINDS` in stable order and that a non-Kundli biodata plan is unchanged.

- [ ] **Step 2: Change `PageSpec`** to `{ kind: 'kundli'; chartKind: ChartKind }` and make `documentPlan` append the ten chart entries only when `data.kundli` exists.

- [ ] **Step 3: Thread `chartKind` through `TemplateSheet`.** Preserve `page` behavior for biodata pages and pass `frameSrc` to Kundli pages instead of dropping it.

- [ ] **Step 4: Update the development sample route.** Use the existing sample Kundli for D1/Chandra/Surya and explicit `fixtures.ts` for D2–D10/Dasha. Keep the fixture label visible so visual proofing cannot be mistaken for customer calculation.

- [ ] **Step 5: Run the plan tests and commit.**

```bash
npm test -- --test-name-pattern="document plan"
git add src/templates/document.ts src/templates/render.tsx src/app/print/sample/[slug]/page.tsx tests/kundli-document-plan.test.ts
git commit -m "feat(kundli): route ten chart pages"
```

## Task 4: Make the Kundli page shell frame-aware

**Files:**
- Modify: `src/templates/kundli/page-theme.ts`
- Modify: `src/templates/kundli/kundli-page.tsx`
- Create: `src/templates/kundli/chart-page.tsx`
- Modify: `src/templates/render.tsx`
- Modify: `tests/page-theme.test.ts`

- [ ] **Step 1: Extend `PageTheme`** with explicit frame presentation values: `kind: 'plain' | 'rule' | 'devotional' | 'artwork'`, `padding`, and optional artwork source. `pageThemeFor` must preserve existing devotional, Chitra, traditional, minimal, modern, and premium values.

- [ ] **Step 2: Add frame-theme tests.** For every `TEMPLATES` entry, assert a valid paper/ink/accent/rule theme. For Chitra entries, assert the artwork frame kind and source identity. For devotional entries, assert the motif is retained.

- [ ] **Step 3: Build `ChartPage`** as the shared shell. It owns the reference header, title/subtitle slot, chart body slot, detail slot, method footer, and disclaimer. It must not inspect planetary values.

- [ ] **Step 4: Update `KundliPage`** to select the view model by `chartKind`, render the selected frame behind the shell, and show a localized unavailable state for future data that is absent. Preserve the existing D1 manual/computed behavior.

- [ ] **Step 5: Run frame-theme tests and typecheck.**

```bash
npm test -- --test-name-pattern="template theme|Chitra|devotional"
npm run typecheck
```

- [ ] **Step 6: Commit the shell.**

```bash
git add src/templates/kundli/page-theme.ts src/templates/kundli/kundli-page.tsx src/templates/kundli/chart-page.tsx src/templates/render.tsx tests/page-theme.test.ts
git commit -m "feat(kundli): add frame-aware chart shell"
```

## Task 5: Implement the shared reference chart body and two-column table

**Files:**
- Modify: `src/templates/kundli/north-chart.tsx`
- Modify: `src/templates/kundli/south-chart.tsx`
- Modify: `src/templates/kundli/planet-table.tsx`
- Modify: `src/templates/kundli/geometry.ts`
- Modify: `tests/kundli-geometry.test.ts`
- Modify: `tests/kundli-chart-view-model.test.ts`

- [ ] **Step 1: Add geometry tests** for reference-lagna house mapping, empty cells, crowded cells, stable graha ordering, and all labels staying inside their cell boxes.

- [ ] **Step 2: Change chart components** to consume `ChartViewModel`, not raw `Kundli`. Use the same North Indian geometry for D1, Chandra, Surya, D2, D3, D4, D7, D9, and D10; use the view model’s reference Lagna for house placement.

- [ ] **Step 3: Match the supplied layout hierarchy.** Use the frame rule color for chart lines, the frame paper for cell fills, accent for the title/selected Lagna marker, and a faint watermark only where the existing frame already supplies one.

- [ ] **Step 4: Replace the single wide table with a responsive two-column table.** Split the stable graha list into left/right columns. Include Graha, Sign, House, and Degree when available. On narrow screens stack the columns; in print keep them side by side.

- [ ] **Step 5: Add an explicit unavailable state** that says the selected chart is not calculated yet and never inserts fixture values into customer output.

- [ ] **Step 6: Run focused geometry and type tests, then commit.**

```bash
npm test -- --test-name-pattern="north cells|house and sign mapping|grahas map|layoutLabels|chart view model"
npm run typecheck
git add src/templates/kundli tests/kundli-geometry.test.ts tests/kundli-chart-view-model.test.ts
git commit -m "feat(kundli): match reference chart layout"
```

## Task 6: Implement the Dasha timeline body

**Files:**
- Create: `src/templates/kundli/dasha-timeline.tsx`
- Modify: `src/templates/kundli/chart-page.tsx`
- Modify: `src/lib/kundli/labels.ts`
- Modify: `src/lib/kundli/types.ts`
- Create: `tests/kundli-dasha.test.ts`

- [ ] **Step 1: Write Dasha view-model tests** for stable period ordering, current-period identification, missing Dasha data, and locale labels.

- [ ] **Step 2: Define `DashaPeriod`** with graha, start, end, duration label, optional sub-period, and current flag. Do not calculate dates in the component.

- [ ] **Step 3: Render the reference timeline.** Use one column per major period, a pattern plus label for the current period, a compact period table below, and a current sub-period line. On mobile, stack columns vertically.

- [ ] **Step 4: Add the localized title, “current period,” sub-period, method, and unavailable copy** for English, Hindi, and Marathi.

- [ ] **Step 5: Run Dasha tests and commit.**

```bash
npm test -- --test-name-pattern="Dasha"
npm run typecheck
git add src/templates/kundli/dasha-timeline.tsx src/templates/kundli/chart-page.tsx src/lib/kundli/labels.ts src/lib/kundli/types.ts tests/kundli-dasha.test.ts
git commit -m "feat(kundli): add Dasha timeline layout"
```

## Task 7: Add localized chart labels and accessibility summaries

**Files:**
- Modify: `src/lib/kundli/labels.ts`
- Modify: `src/i18n/messages/en.json`
- Modify: `src/i18n/messages/hi.json`
- Modify: `src/i18n/messages/mr.json`
- Modify: `src/templates/kundli/north-chart.tsx`
- Modify: `src/templates/kundli/south-chart.tsx`
- Modify: `src/templates/kundli/planet-table.tsx`
- Create: `tests/kundli-labels.test.ts` additions

- [ ] **Step 1: Add label tests** for all ten chart titles, the divisional pill, Dasha labels, unavailable copy, fixture warning, and the existing English/Hindi/Marathi graha abbreviations.

- [ ] **Step 2: Add localized labels** without changing existing keys’ meaning. Keep the current label ordering and Devanagari digit behavior.

- [ ] **Step 3: Add accessible chart summaries.** Each SVG receives a locale-aware `aria-label`; the table remains the text equivalent. Use text, not color, for Lagna, node, warning, and current-period state.

- [ ] **Step 4: Run label tests and commit.**

```bash
npm test -- --test-name-pattern="labels|chart titles|Dasha"
git add src/lib/kundli/labels.ts src/i18n/messages src/templates/kundli tests/kundli-labels.test.ts
git commit -m "feat(kundli): localize chart pages"
```

## Task 8: Verify every catalogue frame and print layout

**Files:**
- Modify: `scripts/kundli-check.ts`
- Modify: `scripts/fit-check.ts`
- Modify: `scripts/proof-sheet.ts`
- Modify: `src/app/print/sample-kundli/[variant]/page.tsx`
- Create: `tests/kundli-frame-matrix.test.ts`

- [ ] **Step 1: Add the frame matrix test.** Iterate over every `TEMPLATES` entry and every `CHART_KINDS` entry. Assert that the selected frame theme has required paper, ink, accent, rule, and typography values and that the chart kind is accepted by the page model.

- [ ] **Step 2: Extend the development proof route** so a selected template can render all ten chart pages with fixtures and an explicit fixture label.

- [ ] **Step 3: Extend `kundli:check`** to check chart SVG bounds, table bounds, footer bounds, and no overlap with the frame artwork safe area.

- [ ] **Step 4: Run the proof matrix** at 794 × 1123 and at the editor preview width. Capture English, Hindi, and Marathi for at least one devotional, one Chitra, one traditional, one minimal, one modern, and one premium template.

```bash
npm run kundli:check
npm run fit
npm run proof
```

- [ ] **Step 5: Fix only measured overflow or clipping**, then commit the verification tooling and matrix assertions.

```bash
git add scripts src/app/print/sample-kundli tests/kundli-frame-matrix.test.ts
git commit -m "test(kundli): verify chart frame matrix"
```

## Task 9: Run the complete verification gate and review the diff

**Files:**
- Read: all changed files
- Modify: only files with verified failures

- [ ] **Step 1: Run the full test suite.**

```bash
npm test
```

Expected: all existing tests plus chart-kind, Dasha, document-plan, labels, and frame-matrix tests pass.

- [ ] **Step 2: Run static checks and production build.**

```bash
npm run lint
npm run typecheck
npm run build
git diff --check
```

- [ ] **Step 3: Run browser smoke checks** on the editor and a sample print route. Verify D1 calculated/manual states, all ten chart page titles, Chitra artwork, devotional chrome, Hindi/Marathi labels, mobile scaling, console errors, and no birth-data request caused by template switching.

- [ ] **Step 4: Review the diff against the approved spec.** Confirm no existing biodata renderer was replaced, no fixture data reaches customer output, no chart placements are mutated by themes, and no unrelated files are reverted.

- [ ] **Step 5: Commit only the implementation changes after all gates pass.**

```bash
git add src tests scripts package.json package-lock.json
git commit -m "feat(kundli): render frame-aware chart pages"
```

## Plan self-review

- **Spec coverage:** chart catalogue is covered by Tasks 1–3; shared shell and frame preservation by Task 4; geometric chart layout by Task 5; Dasha by Task 6; localization/accessibility by Task 7; all-template print verification by Task 8; regression gates by Task 9.
- **No placeholder output:** future chart data is unavailable unless a validated report snapshot exists; fixtures are restricted to development proof routes and visibly labeled.
- **Type consistency:** `ChartKind` is defined once in `src/lib/kundli/charts/types.ts`; `PageSpec.chartKind`, view models, fixtures, labels, and tests all consume it.
- **Scope boundary:** no external geocoder, calculation network, astrological interpretation, or replacement of existing biodata templates is included.
