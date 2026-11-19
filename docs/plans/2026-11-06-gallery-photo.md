# Gallery Photo Implementation Plan

> **Execution:** Implement inline and preserve the existing uncommitted template work; do not commit without a request.

**Goal:** Show the supplied portrait in every public gallery template and measure photo/text fit in every supported language.

**Architecture:** Keep the portrait in a public sample asset, applied only to gallery and explicit proof data—not to saved customer drafts. Templates with no current photo gain a conditional portrait while retaining their existing photo-free rendering.

**Tech Stack:** Next.js, TypeScript, Playwright, existing template catalogue and fit checks.

## Tasks

1. Add a regression test confirming gallery sample data carries the approved portrait but regular `sampleFor` stays independent of public sample images; run the test and observe it fail.
2. Copy the supplied JPEG to a clearly named public sample asset without altering the original. Add a gallery-sample helper and use it in `src/components/template-card.tsx`; expose the same sample only through an explicit proof-page query for local measurement.
3. Update `src/templates/saral.tsx` so its minimal layouts show an optional portrait without clipping or obscuring names and sections. Leave photo-free output unchanged. Verify all catalogue layouts provide a portrait when sample data contains one.
4. Add a Playwright measurement script that visits all template/language pairs and both pages, waits for images and fonts, measures page overflow and text/photo intersections, and stores a summarized report and screenshots. Exclude decorative background imagery and do not treat overlapping text inside the same text block as a photo collision.
5. Review real rendered gallery thumbnails and full-size screenshots. Fix measured overlap or clipping while respecting the existing uncommitted template designs. Report defects that cannot be safely corrected.
6. Run focused tests, full unit tests, type-check and the measurement script. Report results, limitations and public-photo implications; do not claim success for checks that did not run.
