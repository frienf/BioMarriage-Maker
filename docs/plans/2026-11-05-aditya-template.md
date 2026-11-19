# Plan: Aditya chitra template (new slug `aditya`)

**Date:** 2026-11-05
**Status:** implementation complete; verification green (see report for the one gated item resolved)
**Feature:** One precision-measured, print-ready Chitra template `aditya` from `Design Template/image_6cde4e46.jpg`.

## Outcome

- Prepared copy: `assets/frames/aditya.jpg` (1588 × 2246, ~252 KB, quality 90 jPEG, not under `public/`); preview `public/frames/aditya.jpg` (600 × 849, ~33 KB); reference copy `reference/aditya.jpg` (uncommitted, not under public/).
- Uniform scale 1.6808× (1506 × 2017 art on a pure-white 1588 × 2246 canvas); sides clear ≥ 20 CSS px with x = 41 print px (~20.5 CSS), top/bottom margins ~57 CSS px.
- **No generator sparkle exists in this source** (BR corner sunburst verified ART at 4×; the brief's "sparkle almost certainly present" was disproven by measurement; corner rebuilt from nothing and left untouched).
- Motif `aditya` (invocation `॥ ॐ सूर्याय नमः ॥`, `invLang: 'sa'`, Martel head / Hind body, tileOpacity 0.11), themes appended to `DEV_THEMES`; frame row appended to `CHITRA_FRAMES`; catalogue row appended (`devotional`, layout `chitra`, price ₹49, en/hi/mr, 1 page); Marathi numerals enabled for the aditya slug only; existing `surya` untouched.
- Strategy B used (text starts below the emblem, float clears the oval + sunburst); size 13px; dense Aditya-only settings approved by the owner: lineHeight 1.24, name 26px, section spacing 5px — all scoped to `slug === 'aditya'` in the shared renderer (pattern of existing `simha` special case). All locales hit exactly 1123px at the absolute maximum load.
- 182 of 191 template/language pairs pass `npm run fit` at 1123px (including aditya ×3). The 9 failures are the pre-existing `t2/t3/t4` family (missing art served 404, present on master; unrelated and off-limits).
- `npm run proofs`: stock script aborts at the same pre-existing t2 defect; aditya proof verified with an identical scoped run — data-URI embed, one A4 page, 1 raster (the frame), raster rule ok; PDF page count = 1 via pypdf; mediabox A4.
