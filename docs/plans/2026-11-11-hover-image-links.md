# Homepage Hover Image Links Implementation Plan

**Goal:** Replace the four homepage style cards with accessible, spring-following biodata previews.

**Architecture:** Render real template sheets in each native link for touch, focus and no-script fallback. A separate pointer-transparent preview follows a mouse with Motion values only when hover and motion are available.

**Tech stack:** Next.js, React, existing Motion library, CSS and Playwright.

- [x] Add a browser regression script for four destinations, mouse following, keyboard preview, reduced motion, touch and no-JavaScript navigation; confirm it fails before implementation.
- [x] Implement the list and follower using the existing template sheet renderer and motion tokens, with no new dependency.
- [x] Style using existing Toran tokens, maintaining visible focus, mobile thumbnails and reduced-motion fallback.
- [x] Run the browser regression, typecheck, tests and targeted lint; inspect desktop and mobile screenshots.

Preserve existing uncommitted work; do not change other homepage sections or commit files.
