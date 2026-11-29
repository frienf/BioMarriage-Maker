# Kundli 18-Chart Calculation and Template Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add validated contracts for the 18 requested Kundli outputs, implement the smallest production-safe divisional chart path, and verify the resulting pages inside every biodata template.

**Architecture:** Extend the existing engine and chart view-model boundaries without making Jagannatha Hora or the local VedAstro audit a runtime dependency. Keep fixture-only values isolated, reuse the existing North Indian geometry and frame-aware shell, and run a browser matrix only after calculation and fit gates pass.

**Tech Stack:** TypeScript, Node test runner, Next.js/React, Playwright, existing Astronomy Engine adapter, local VedAstro source and Jagannatha Hora comparison evidence.

---

## File and responsibility map

- Modify `src/lib/kundli/engine/contract.ts`: feature identifiers and calculated bundle contracts.
- Modify `src/lib/kundli/charts/types.ts`: the single requested chart catalogue and calculated chart metadata; retain legacy D4 compatibility where existing routes require it.
- Modify `src/lib/kundli/charts/view-model.ts`: dispatch calculated D1, Chandra, Surya, and divisional results without fixture leakage.
- Create `src/lib/kundli/engine/ts/vargas.ts`: pure degree-to-varga rules and boundary validation.
- Modify `src/lib/kundli/engine/ts/engine.ts`: expose only validated varga features and derived placements.
- Create `src/lib/kundli/engine/ts/vimshottari.ts`: pure validated period generation.
- Modify `src/lib/kundli/server/orchestrator.ts`: request feature mapping and safe result availability.
- Modify `src/lib/kundli/charts/fixtures.ts`: keep existing fixtures marked and add no customer-facing values.
- Modify `src/lib/kundli/labels.ts` and `src/templates/kundli/kundli-page.tsx`: labels and dispatch for the expanded catalogue.
- Modify `scripts/kundli-check.ts` and `scripts/fit-check.ts`: calculation and frame-fit matrix coverage.
- Create `scripts/kundli-template-audit.ts`: browser geometry assertions for every template and chart kind.
- Create or modify `tests/kundli-vargas.test.ts`, `tests/kundli-chart-view-model.test.ts`, `tests/kundli-engine-contract.test.ts`, and `tests/kundli-template-audit.test.ts`: regression coverage.

## Phase 1 — calculation and chart structure

### Task 1: Lock the expanded public contract

- [ ] Add all 17 requested geometric kinds plus `dasha` to the chart catalogue and type unions; retain existing D4 as a legacy-compatible kind if removing it would break current document/proof routes.
- [ ] Add only the feature identifiers required to request validated divisional data; preserve existing feature names.
- [ ] Write contract tests that assert the exact ordered catalogue and reject fixture status from calculated result types.
- [ ] Run the focused contract tests and typecheck.

### Task 2: Add pure divisional rules

- [ ] Add a pure `vargas.ts` module with normalized degree input, sign normalization, explicit rule names, and one function per supported D2/D3/D7/D9/D10/D12/D16/D20/D24/D27/D30/D40/D45/D60 rule.
- [ ] Use the readable VedAstro `Vargas.cs` and its tests as comparison evidence, recording any selected convention in the ruleset string.
- [ ] Cover exact sign boundaries, zero degrees, 29°59′… values, Rahu/Ketu, and invalid degrees with focused tests.
- [ ] Keep the implementation independent of React, templates, fixtures, and the local audit directory.

### Task 3: Wire validated divisional output into the engine

- [ ] Extend the engine bundle with derived sign/degree placements and explicit availability/provenance for each validated divisional feature.
- [ ] Derive Chandra and Surya reference lagnas from the existing D1 placements.
- [ ] Request and calculate only the features supported by the engine; preserve gated/unavailable behavior for any rule without comparison evidence.
- [ ] Add engine self-check assertions for one normal case and one boundary case per rule family.
- [ ] Run engine, schema, provenance, and existing regression tests.

### Task 4: Add Vimshottari calculation safely

- [ ] Implement a pure period generator from Moon nakshatra/pada and an explicit year-length convention.
- [ ] Validate ordering, non-overlap, parent containment, balance-at-birth, and optional reference-instant current markers.
- [ ] Return unavailable/gated status for missing or ambiguous inputs instead of fixture substitution.
- [ ] Add focused tests for sequence order, balance, nested containment, and malformed periods.

### Task 5: Connect the chart view model and render dispatch

- [ ] Make calculated chart results the only source for customer chart pages.
- [ ] Keep `CHART_FIXTURES` and `DASHA_FIXTURE` available only to development proof routes.
- [ ] Add localized labels for every chart title and the Dasha fields.
- [ ] Reuse the existing North Indian geometry/table renderer and frame shell; do not create one renderer per chart kind.
- [ ] Add crowded-label and unavailable-state regression cases.

### Task 6: Phase 1 verification gate

- [ ] Run the unit suite, `npm run typecheck`, `npm run lint`, `npm run kundli:check`, and `npm run fit`.
- [ ] Confirm the production build contains no fixture-only route or reference marker.
- [ ] Review the diff for privacy, provenance, and customer-route leakage before starting visual work.

## Phase 2 — visual rendering inside every biodata template

### Task 7: Build the exhaustive audit script

- [ ] Enumerate the catalogue from `src/templates/catalog.ts`, supported locales, and the 18 chart kinds.
- [ ] Start or target one clean development server and use Playwright to load each development proof route.
- [ ] Record chart/table/frame/artwork bounds, overflow, SVG text containment, accessibility names, and fixture-marker scope.
- [ ] Emit a deterministic JSON/Markdown report with template, locale, chart kind, viewport, and failure reason.

### Task 8: Fix only measured layout failures

- [ ] Reproduce each failed template/chart combination at print and editor widths.
- [ ] Adjust shared frame padding, chart/table sizing, or template-specific content bounds only where the report identifies a real collision.
- [ ] Preserve the template artwork and typography; do not solve overflow by clipping or hiding data.
- [ ] Add a regression fixture for every repaired failure.

### Task 9: Phase 2 verification gate

- [ ] Run the full browser audit, existing frame matrix, fit checks, accessibility checks, and production build.
- [ ] Inspect representative screenshots for D1, a dense divisional chart, and Dasha for every template family.
- [ ] Confirm customer routes remain free of fixture values and development markers.
- [ ] Record the final evidence and commit the scoped change.

## Required commands

```powershell
npm test
npm run typecheck
npm run lint
npm run kundli:check
npm run fit
npm run build
npm run kundli:template-audit
```

## Acceptance evidence

- Exact 18-kind contract and focused contract tests.
- Rule-level varga tests with declared convention and boundary coverage.
- Engine self-check and provenance evidence.
- Dasha sequence/containment tests.
- Full template × locale × chart-kind geometry report.
- A4 fit, accessibility, lint, typecheck, and production build output.
