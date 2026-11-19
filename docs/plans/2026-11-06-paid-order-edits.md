# Paid Order Edits Implementation Plan

> **For agentic workers:** Use executing-plans to implement this plan inline. Steps use checkbox (`- [ ]`) syntax for tracking. Do not commit without user authorization.

**Goal:** Allow two free, validated updates to an active paid biodata order without allowing upgrades above the original purchase price.

**Architecture:** Reuse the existing order token, editor and `editsUsed` field. Treat `editsUsed` as the order revision: atomic compare-and-swap protects saves, and revision-specific PDF paths plus a revision check on the print page protect rendering from edit races. Keep editing state separate from the new-order local draft.

**Tech Stack:** Next.js, React, TypeScript, PostgreSQL, Drizzle ORM, Playwright, Node test runner.

**Specification:** `docs/specs/2026-11-06-paid-order-edits-design.md`.

## File responsibilities

- `src/lib/order-edits.ts`: eligibility, data validation and optimistic, atomic save.
- `src/app/api/orders/[token]/edit/route.ts`: private GET and PATCH for editing.
- `src/app/[locale]/orders/[token]/edit/page.tsx`: edit route and eligibility gate.
- `src/components/editor/editor.tsx`: shared editor with distinct purchase and paid-edit modes.
- `src/components/order-panel.tsx` and order page: edit entry point and unavailable states.
- `src/lib/pdf.ts`, `src/lib/orders.ts`, download and print routes: revision-specific rendering, invalidation and cleanup.
- `src/i18n/messages/{en,hi,mr}.json`: customer-facing copy in all supported locales.
- `tests/` and `scripts/e2e-check.ts`: rules and database-backed regression coverage.

## Task 1: Establish a safe baseline

- [ ] Run `npm test` and `npm run typecheck`; record existing failures, if any.
- [ ] Check `docker info` and test database availability without changing any configured database. Never run `db:push` or destructive tests against an unverified database.
- [ ] Write focused tests for eligibility, price ceilings, unchanged submissions, and server validation. Use the existing `tests/**/*.test.ts` style and run the new file with `node --test --experimental-strip-types` to observe failure before implementation.

## Task 2: Atomic edit service and endpoint

- [ ] Implement a pure eligibility function covering paid status, deletion, expiration, remaining edits, original template and catalogue price. Preserve the original template even after its price increases; require other selected templates to cost no more than the stored order price.
- [ ] Validate the existing `biodataSchema`, `checkBiodata`, `unsupportedIn`, template existence and locale compatibility before mutation. Normalize data before comparing for unchanged submissions.
- [ ] Add `GET` and `PATCH` under `src/app/api/orders/[token]/edit/route.ts`. Return `Cache-Control: private, no-store`; reject inaccessible orders without returning biodata. PATCH receives `{ biodata, expectedRevision }` and distinguishes invalid input, unchanged data, stale revisions, and unavailable orders.
- [ ] Save using one conditional database update that requires matching token, paid and non-deleted status, future expiration, remaining allowance, and matching `editsUsed`. Set biodata, template, locale, increment `editsUsed`, and clear PDF status/path in that same update. A stale or repeated save must not consume a second edit. Never alter price, payment, expiry, or download counters.
- [ ] Run focused tests, then extend the isolated database integration harness to check two successful saves, no-op, stale concurrent submissions, invalid data, more expensive template, expired/deleted/unpaid orders, and unchanged financial and allowance fields.

## Task 3: Race-safe PDF caching

- [ ] Add tests demonstrating that a save concurrent with a print/render cannot publish a stale PDF, and that deletion concurrent with rendering cannot leave a downloadable PDF.
- [ ] Use `editsUsed` as the immutable revision for a PDF request. Keep revision zero compatible with the existing `<token>.pdf` cache; use distinct versioned paths for subsequent revisions. Validate revisions as nonnegative integers before constructing paths.
- [ ] Pass the expected revision into the print route and refuse requests whose order revision no longer matches. Generate to a revision-specific temporary file; publish only while the order is still paid, active, not deleted, and on the same revision. Recheck immediately before serving. A stale or failed attempt must return the reserved download allowance.
- [ ] On save and erasure, remove only the exact known old revision files, never a broad filesystem path. Handle in-flight old renders by deleting their own temporary output when their revision check fails. Verify that an edit after a completed download invalidates the old output and the next download contains new biodata.
- [ ] Run the focused race tests and the isolated database integration suite, including existing download-count and deletion checks.

## Task 4: Edit UI and localization

- [ ] Add the edit link to active paid orders with remaining edits. Show the count and explain unavailable states; keep the existing order-token access model.
- [ ] Add the edit page and load the server-authorized purchase into the editor. Do not read or write the shared `biodata-maker.draft.v1` key in paid-edit mode.
- [ ] Filter the template selector to eligible choices; show current remaining edits, save and cancel actions, and validation or conflict messages. Warn before navigating away with unsaved edits. A no-op save must not spend an edit.
- [ ] Reuse existing preview and overflow checks, then PATCH with the revision read on entry. Return to the order page after success. Retain the current input and show a clear action after failed or stale saves.
- [ ] Add corresponding English, Hindi and Marathi messages and update translation-parity tests. Do not claim professional native-speaker review.
- [ ] Browser-test desktop and 390px mobile states, keyboard navigation, edit count, cancel, no-op, validation, conflict, and successful save with an isolated test order.

## Task 5: Final verification

- [ ] Run `npm test`, `npm run typecheck`, and the project's applicable lint/build checks. Report actual results and any pre-existing failures.
- [ ] Run `npm run e2e` only against a verified isolated database and test-only secrets; otherwise explicitly report that database-backed behavior was not verified. Never make a live payment.
- [ ] Review the diff for credentials, privacy leaks, revision races, translations, and scope. Leave unrelated user files untouched. Report remaining launch blockers separately.
