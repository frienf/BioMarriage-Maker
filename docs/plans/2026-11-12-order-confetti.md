# Paid Order Confetti Implementation Plan

**Goal:** Celebrate download attempts and provide a replay control on paid orders without changing the download flow.

**Architecture:** A client component owns the existing download link, the replay button, and a transient decorative particle layer. Particle trajectories are generated only on activation; reduced-motion preferences disable movement.

**Tech Stack:** React, Motion, next-intl, existing Toran CSS tokens and Node/Playwright tests.

- [x] Add and run a failing test for randomized particle count and trajectory bounds with a supplied random source.
- [x] Implement the particle generator and localized paid-order controls; preserve the existing link and callback.
- [x] Test activation, replay, keyboard, cleanup, reduced motion, no-JavaScript link, and non-paid states in an isolated browser fixture.
- [x] Run unit tests, translation checks, lint and typecheck; record any environment limitations.

Browser verification used an isolated fixture with a simulated PDF response; no real customer order or payment was used. A production build was not run.
