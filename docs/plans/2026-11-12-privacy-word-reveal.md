# Privacy Word Reveal Implementation Plan

**Goal:** Emphasize the existing homepage privacy paragraph word by word while it scrolls into view.

**Architecture:** A small client component wraps the existing localized paragraph and maps scroll progress to each word's emphasis. CSS uses existing Toran text colors, while reduced-motion and server-rendered content remain readable.

**Tech Stack:** React, Motion, next-intl, Toran CSS and Playwright.

- [x] Add and run a failing browser check for word-level scroll progression and static accessible text.
- [x] Implement the paragraph component and integrate it into the existing privacy section without changing its translated copy or links.
- [x] Verify forward and reverse scrolling, contrast, English/Hindi/Marathi, mobile and desktop, reduced motion, and no-JavaScript rendering.
- [x] Run the project tests, targeted lint and typecheck; record any verification limitations.

Browser tests ran in isolated Chromium. A real screen reader, other browser engines, and a production build were not tested.
