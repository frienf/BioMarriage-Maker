# Stacked Toasts Implementation Plan

**Goal:** Provide accessible stacked notifications for the approved actions throughout the app.

**Architecture:** Mount a client-side toast provider beneath the existing locale and motion providers. Action handlers publish localized messages; inline errors and native actions stay intact. Each toast owns its dismissal timer and pauses while focused or hovered.

**Tech Stack:** React, Motion, next-intl, existing Toran styles, Node and Playwright.

- [x] Add a browser regression check against an isolated order fixture and confirm that the first toast assertion fails.
- [x] Build the provider, accessible live region, dismissible stack, localized labels and reduced-motion behavior.
- [x] Connect order copy, editor photo and paid-save, and payment-error actions without removing inline feedback.
- [x] Test stacking, keyboard dismissal, pause and timeout, errors, translations, reduced motion and existing flows; run lint, typecheck and unit tests.

Browser tests used isolated fixtures with simulated payment and save responses. A real screen reader, actual payment and production build were not tested.
