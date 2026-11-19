# Template Photo and Text Alignment Implementation Plan

> **For agentic workers:** Use executing-plans to implement and verify these tasks in the current workspace without discarding existing changes.

**Goal:** Align photos with artwork and keep text inside readable regions on existing biodata templates.

**Architecture:** Correct per-frame geometry against actual A4 artwork and retain overflow detection. Use browser screenshots and regression tests, with multiple locales and content densities.

**Tech Stack:** Next.js, TypeScript, Playwright, Node test runner, Sharp.

---

### Task 1: Establish valid visual baseline

- [ ] Render each listed template at 794 × 1123 after font and image loading; compare slots and artwork visually, including both pages when applicable.
- [ ] Record the affected frame coordinates and safe content boundaries; distinguish artwork errors from intentionally inset photo mats.

### Task 2: Correct verified defects

- [ ] Add targeted regression tests for measured frame slots and safe text boundaries in `tests/chitra-frames.test.ts` and verify they fail on the baseline.
- [ ] Update `src/templates/chitra-frames.ts`, `src/templates/chitra.tsx`, and other affected template components only as required by visual evidence.
- [ ] Preserve all populated fields and document cases where maximum content cannot fit without loss of readability.

### Task 3: Verify

- [ ] Re-render the affected templates with and without photographs, at supported locales, with long and full data.
- [ ] Inspect full-size before/after renders for mask and text collisions, not just DOM rectangles.
- [ ] Run unit tests, typecheck, lint, and feasible fit and browser checks; report failures and unverified cases.
