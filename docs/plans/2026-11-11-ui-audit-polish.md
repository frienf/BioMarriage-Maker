# UI Audit Polish Implementation Plan

**Goal:** Repair the approved responsive, accessibility and readability issues while preserving the Toran design and existing behavior.

**Architecture:** Keep A4 artwork at its original dimensions and adapt only its displayed scale. Use shared tokens and existing localized copy where possible; retain form and payment logic.

**Tech Stack:** Next.js, React, CSS, Playwright.

- [x] Add a browser regression check for preview width, JavaScript-disabled homepage visibility, contrast and pricing readability; observe failures against the current app.
- [x] Repair responsive previews at their shared rendering boundary and verify template detail, editor and review without changing A4 measurements or print output.
- [x] Correct contrast, invalid-field layout shift, decorative width animation and homepage no-JavaScript visibility; preserve existing focus and reduced-motion rules.
- [x] Replace the long pricing catalogue list with compact dynamically generated summaries and use the localized gallery action; preserve dynamic prices and destination.
- [x] Run the regression check, typecheck and project tests. Review desktop and mobile screenshots and disclose any untested states.

No commits, route removals, legal-name inventions or unrelated changes.
