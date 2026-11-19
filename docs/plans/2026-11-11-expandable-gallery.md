# Expandable Gallery Implementation Plan

**Goal:** Add accessible expandable template previews without breaking gallery navigation or filtering.

**Architecture:** Keep server-rendered card links as progressive fallback. Intercept ordinary card activation in the client grid, use the existing Motion `layoutId` for the card-to-dialog transition, and display a native modal dialog with the actual template preview.

**Tech stack:** Next.js, React, Motion, CSS, Playwright.

- [x] Add a browser regression check covering activation, keyboard dismissal and focus return, detail navigation, reduced motion, mobile sizing and no-JavaScript fallback; observe failure before implementation.
- [x] Add the dialog and shared transition to the gallery grid, preserving modified-click link behavior, filtering and existing detail-page cards.
- [x] Add localized dialog labels and style the overlay with existing Toran tokens; ensure the full preview scales to its available width.
- [x] Verify the browser checks, translations, existing tests, typecheck and targeted lint; inspect desktop and mobile screenshots.

Preserve existing uncommitted work and do not add dependencies or make commits.
