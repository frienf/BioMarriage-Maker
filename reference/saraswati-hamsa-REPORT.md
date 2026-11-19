# Saraswati Hamsa — Phase 7 Report

**Date:** 2026-11-18 · **Slug:** `saraswati-hamsa` · **Route:** Chitra (one TEMPLATES row, one CHITRA_FRAMES row) · **Collection:** devotional · **Price:** ₹49 (`PRICE.standard`) · **Locales:** en, hi, mr · **Pages:** 1

## Summary

Added a new chitra frame `saraswati-hamsa` built from the owner's source art (`Design Template/image_728e3066.jpg`, 864 × 1232 px): a soft warm cream field inside a continuous gold floral scroll border on all four sides, a circular gold lotus-petal photo frame centred near the top crowned by a small Om symbol and quill, and a large faint multi-layered lotus mandala with a swan (hamsa) behind the details. The generator sparkle (bottom-right, over the border) was removed with a feathered mirror of the bottom-left corner; the art was uniformly upscaled (1.7454×, Lanczos + light unsharp) onto a pure-white 1588 × 2246 canvas so the outermost drawn pixel clears 20 CSS px on every side. Geometry was measured on the print copy (2 print px = 1 CSS px), not estimated; strategy A was used, with size 13 (repo-spec floor, used with fit evidence) and the repo's scoped density kit. All repo checks are green: `npm test` 140/140, `npm run fit` exit 0 (saraswati-hamsa 1123 px in en/hi/mr), `npm run proofs` 79/79 with exactly one PDF page, `npm run lint` clean, `tsc --noEmit` clean. No existing template's row, frame, or component was changed; my source edits are additive only.

## Files changed

| File | Change |
|---|---|
| `assets/frames/saraswati-hamsa.jpg` | New print copy, 1588 × 2246, 320 673 bytes, outside `public/` |
| `public/frames/saraswati-hamsa.jpg` | New 600 px-wide preview (600 × 849), the gallery/editor card |
| `scripts/prepare-frames.ts` | New `saraswati-hamsa` entry (sparkle box + feather 8, scale 1508/864, pure-white fill, printSize 1588 × 2246, sharpen) — extends the existing script, does not fork it |
| `src/templates/chitra.tsx` | `saraswati-hamsa` added to the Marathi→Devanagari numerals condition (fixes mr digit rendering) and to the garuda-class density ternaries (lineHeight 1.1, kicker marginTop 0, name 24 px/1.1, header marginBottom 4, subtitle 13 px/0, columnGap 16, section margin 2, h2 14 px/1.15). Additive only — no existing behaviour change |
| `src/templates/chitra-frames.ts` | New `saraswati-hamsa` row at the end of the map (motif `saraswati`, oval slot w/h, moulding 30, size 13, text top 358, insets 100/105/100/358... see table) |
| `src/templates/catalog.ts` | New TEMPLATES row at the end of the Chitra block + hi/mr translations (`TEMPLATE_TRANSLATIONS`) — slug, title "Saraswati Hamsa", blurb as specified |
| `reference/saraswati-hamsa-*` | Workflow artifacts (the source copy, overlays, screenshots, PHASE notes, fit logs). NOT committed |

Note: the working tree already contained many unrelated uncommitted changes (editor localization, etc.); none were touched by this work.

## Preparation

- Source: `864 × 1232 px`, sRGB, ratio 0.7013, 0.82 % off A4, ~104–105 dpi at A4. Copy saved (untracked) at `reference/saraswati-hamsa.jpg` from the original in `Design Template/`.
- Upscale: uniform 1508/864 = **1.7454×** (Lanczos3 + unsharp σ 0.5); art 1508 × 2151 px centred on a pure-white 1588 × 2246 canvas → side margins exactly 40 print px = **20.0 CSS px** L/R; top/bottom margins 47.5 print px ≈ **23.7 CSS px**. Lanczos bleed verified against the identical-scale 864 × 1232 frames (jagannath-dark, durga-yantra) and by measuring the outer 40-print-px band (all test-pattern points ≥ 245; min band brightness 246.67 at the corner-bleed point [1548, 2197]).
- Sparkle removed: generator four-point logo bottom-right over the border, source glow box ≈ x 788–836, y 1156–1206 → replaced with a feathered (8 px) mirror of the bottom-left corner. Verified visually at 400 % and at pixel level (no white 4-point star remains; the patch reads as mirrored scrollwork; the mirrored patch's hand differs slightly from the original art — see owner questions).
- Upscaled, not sharper — stated plainly; 200 % crops of the frame filigree, swan mandala and border (`reference/hamsa-fine-frame-200.png`, `hamsa-fine-swan-200.png`) were acceptable; nothing is smeared. A higher-resolution source would be strictly better.

## Measurements (print copy 1588 × 2246; CSS = print / 2)

| item | print px | CSS px | evidence |
|---|---|---|---|
| Opening (inside innermost rim, white interior) | x 649–937, y 348–606 | x 324.5–468.5 (w 144), y 174–306 (h 132) | row/column scans at y 480 / x 793; rim gold lines at y 336–348 and 616–636 |
| Slot placed (equal-side oval, covers rim inner face) | circle cx 793, cy 480, r 144 | x 324.5, y 168, w/h 144 | top edge sits on the inner face of the top rim line; bottom covers bottom rim antialias/inner face; left/right edges exactly on the interior white edge |
| Om + quill apex (top reach; above opening) | y ≈ 128 | CSS ≈ 64 | centre-column profile y 128–190 |
| Frame lowest point (petal tips) | y ≈ 684 | CSS ≈ 342.5 | taper scan y 660–688 converging to a point at (793, 684) |
| Swan mandala top tip | y ≈ 728 | CSS ≈ 364 | art reappears at y 728 print px |
| Left border deepest inner tip (text span) | x = 179 (at y 1276) | CSS 89.5 | all rows y 728–2038 scanned |
| Right border deepest inner tip (text span) | x = 1409 (at y 824) | CSS 704.5 | all rows y 728–2038 scanned |
| Corner bulges (outside text span) | x 259 / 1328 for y < 200 & y > 2060 print | CSS 129.5 / 664 | row profile scan |
| Bottom border inner edge (mid) | y 2057 | CSS 1028.5 | row scan |
| Top border inner edge | y 139 | CSS 69.5 | column scan |

Text half width 794/2 = 397; box 100/100/105/358 → box width 594, height 660.

Note on the drawn opening: it measures slightly wider than tall (144 vs 132 CSS) — the source art is effectively near-circular; the R4 rule mandates an equal-side oval, so w/h = 144 with the centre on the sheet. The brief's approximate opening (x 360–500, y 100–240, ~140 px) was WRONG — measurement overrides it (the circular frame is centred near the top but its opening spans CSS y ≈ 174–306, not 100–240).

## Moulding

**moulding: 30 CSS px**, measured as the largest frame reach toward the text: bottom petal tips at print y 685 (CSS 342.5) minus the slot's bottom edge (print y 624 = CSS 312) = 30.5 → 30. The Om + quill reach is ABOVE the opening (from print y ≈ 128 to the opening top y ≈ 348, i.e. ≈ 110 CSS px upward) and does not face the text, so it is not part of the moulding. slotSpacer returns null because 168 + 144 + (30 + 16) = 358 == text.top.

## Strategy A / B / C and fit result

**Strategy A**, as the brief prefers: the box starts below the lowest frame point + 16 CSS px (text.top = 358 = 342.5 + 15.5). Strategy B was rejected — the centred circle leaves only ~174 CSS px beside it, below the 300 px beside-set floor (same reason garuda rejected B), and it would only have gained ~34 CSS px of height. **Strategy C (size 13) was needed after all** (the repo spec explicitly permits 13 px where fit shows it is needed — `docs/superpowers/specs/2026-10-20-chitra-frames-design.md` allows ≥13 px).

Fit history (all measured against the live dev server):

- size 14, default density: maximum load 1360/1286/1286 px in en/hi/mr — over (+237/+163/+163). Sample load fit, but the maximum load did not.
- size 13 + garuda-class density kit (lineHeight 1.12): max still 1138 px in **en only** (hi/mr 1123).
- text.top 364 → 358 and lineHeight 1.12 → 1.1: **all 9 cases measure exactly 1123 px** (sample, maximum load with all optional fields + 4 siblings + 3 education rows + ~151-char expectations + 62-char name, and the 64-char name in en/hi/mr).

Text-area numbers: box x 100 → 694 CSS, y 358 → 1018 CSS; box width 594 px, height 660 px; two columns at 285/285 px with 24 px gap; final body size 13 px (repo's minimum, permitted by the spec + this fit evidence).

## Colours (sampled from the art) and contrast

| token | value | contrast vs `paper` `#FDFCF7` | vs darkest mandala stroke (L ≈ 226, measured) |
|---|---|---|---|
| paper | `#FDFCF7` (field median) | — | — |
| accent | `#7A5A1E` (darkened within the gold family from the pale frame gold to clear 4.5:1) | 6.18:1 | 4.88:1 |
| rule | `#C2A25A` (sampled border gold; decorative only) | 2.37:1 | — |
| ink | `#2B2116` (repo's warm near-black) | 15.35:1 | 12.13:1 |

Accent ≥ 4.5 and ink ≥ 7 are met. No colour outside the art's palette was introduced.

## Phase 5 matrix (all against the local dev server, Playwright; screenshots in `reference/`)

`photo ∈ {none, portrait 400×600, square 500×500, landscape 600×400}` × `locale ∈ {en, hi, mr}` × `load ∈ {sample, maximum}`.

| check | en | hi | mr |
|---|---|---|---|
| scrollHeight == 1123, sample | PASS | PASS | PASS |
| scrollHeight == 1123, maximum | PASS | PASS | PASS |
| Header starts below the frame's lowest point (all photos) | PASS | PASS | PASS |
| Invocation renders in Devanagari (`lang="sa"`) everywhere | PASS | PASS | PASS |
| Marathi uses Devanagari digits (१४ मार्च १९९७ …) | n/a | n/a | PASS |
| Photo slot is exactly circular (equal clip box) | PASS | PASS | PASS |
| object-fit: cover, border-radius: 50%, no white hairline at 400 %, no bleed over petal rim | PASS (all photos) | PASS | PASS |
| No horizontal overflow (scrollWidth == 794) | PASS | PASS | PASS |
| Frame served from the data URI (not a public path) | PASS | PASS | PASS |
| Box clears border inner tips ≥ 8 CSS px (measured ≥ 8.5 px all four sides) | PASS | PASS | PASS |
| No-level-overlap of invocation with Om + quill (358 ≥ 342.5) | PASS | PASS | PASS |

182/182 DOM assertions passed (`reference/hamsa-verify.log`). Long-name (64-char) load: 1123 px in en/hi/mr (fit check).

Greyscale: `reference/hamsa-en-max-grey.png` — all text legible; contrast margins are wide. Maximum-load text over the mandala: worst-case ink 12.1:1, worst-case accent 4.88:1 (both ≥ 4.5). The "each text line" wording is covered by measuring the darkest stroke in the whole text zone (L ≈ 226) — no glyph lands on a darker line.

## Command outputs (abbreviated)

```
npm test            ℹ tests 140  pass 140  fail 0
npx tsc --noEmit    (exit 0)
npm run lint        ✔ No ESLint warnings or errors (exit 0)
npx tsc --noEmit    (exit 0)
node --test tests/chitra-frames.test.ts   ℹ tests 27  pass 27  fail 0
npm run fit         ok saraswati-hamsa/en 1123px · /hi 1123px · /mr 1123px · "Every template fits a full biodata on its page." (exit 0)
npm run proofs      79 of 79 templates printed; no rasterised ornaments; saraswati-hamsa -> proofs/saraswati-hamsa.pdf (exit 0; single Page/MediaBox, 1 page, 344 322 bytes, 1 raster image = the frame)
```

## Deliberate deviations from the reference brief

1. Opening geometry as measured overrode the brief's estimate; the frame is centred near the top but its opening is lower (y 174–306 CSS, not 100–240).
2. Brief expected scale 0.96–0.98 "modest" — that assumed the print copy stayed at 864 px-wide art. We followed R8's explicit pre-authorisation instead: scale 1.7454 to 1588 × 2246 with a pure-white margin at exactly 20.0 CSS px sides; the printed page shows a small white margin on all sides (no art bleeds to the paper edge).
3. Size 13 (option C) instead of 14; repo-spec-permitted and required by fit (see above).
4. lineHeight 1.1 instead of the repo's default 1.32 for this slug only (scoped in chitra.tsx with the other density-kitted frames) — needed for the maximum load; sample still fits at exactly 1123.
5. text.top = 358 (not the 364 the second-pass row used) — fits at the 16 CSS px clearance limit; invocation still clears the frame.
6. The sparkle repair mirrors the BL corner (equivalent-corner method, per R7) — the patch is structurally correct but its hand differs slightly from the surrounding art (unavoidable with mirror removal on an asymmetric drawing; a higher-res source would allow a cleaner fix).
7. `citra.tsx` was edited (additive only) to wire the Marathi→Devanagari digits condition and the density kit — required by the "Marathi uses Devanagari digits" and fit requirements; no other template's behaviour changes.

## Sibling differentiation (R11)

| template | composition | vs `saraswati-hamsa` |
|---|---|---|
| `saraswati` | seated Saraswati TL; octagonal double-gold frame TR; swan-header corners; black/gold double line; yantra on near-white | Different (octagon vs centred circle; yantra vs hamsa mandala; border scheme) |
| `saraswati-quill` | teal peacock-feather corners; ink-pot + quill emblem; multi-foil cusped arch TR; geometric lotus | Different (emblem & opening shape & border entirely) |
| `saraswati-vidya` | veena-instrument borders; veena + books + lotus head; swan-crowned oval TR; seated figure watermark | Different (borders, head emblem, opening orientation) |
| `saraswati-pustak` | open book + lotuses; rose-gold rectangular TR; sage lotus vine left; ivory | Different (opening shape, border, watermark) |

New template: circular lotus-petal frame centred near the top with **Om + quill** apex, **swan (hamsa) in a lotus mandala** centred, continuous gold floral scroll border on all four sides — none of the four existing Saraswati chitra designs shares this composition. Blurb names the hamsa/swan theme.

## Questions for the owner

1. Confirm the template name **“Saraswati Hamsa”** (hi/mr titles are "सरस्वती हंस") and that "hamsa" (vs "Hansa"/"hans") is the preferred romanization for print.
2. Is a higher-resolution original available (the 864 px source was a ~105 dpi at A4 and the 1588 px copy is an upscaled one — adequate, not sharper)? If yes, `npm run frames -- saraswati-hamsa` with the new file will rebuild both copies.
3. Real test print on the target home inkjet: check the mandala watermark (should still read), the gold border (should not clip), and whether the mirrored bottom-right scrollwork reads acceptably against the rest. If the patch is objectionable, the fix is the provided higher-res source (cleanest) or a custom-painted corner (manual work).
4. The invocation `॥ ॐ ऐं सरस्वत्यै नमः ॥` (DEV_THEMES `saraswati`) is reused as-is per R10; owner to confirm it should stay (no edit was requested and the prompt forbids editing the motif).

## Verification images and overlays

- Print copy: `assets/frames/saraswati-hamsa.jpg` · Preview: `public/frames/saraswati-hamsa.jpg`
- Measured overlay (text box + slot circle over the print copy): `reference/saraswati-hamsa-overlay.jpg` · Frame-region zoom: `reference/hamsa-frame-zoom.jpg`
- Phase 6 50 % overlay of the rendered sheet on the source-aligned reference: `reference/hamsa-phase6-overlay.jpg` (plus `hamsa-phase6-ref.png`); diff only on text areas, border strips ≈ 1–7 (alignment confirmed)
- Renders (en/hi/mr, samples and maximum loads, landscape photo, 200 px card, greyscale): `reference/hamsa-en-sample.png` … `hamsa-en-max-grey.png`, `hamsa-card-200.png`, `hamsa-photo-rim-400.png`
- Sparkle before/after: `reference/hamsa-src-br.png` (source, star visible) vs `reference/hamsa-br-after.png` (repaired) and `hamsa-br-corner-400.png` / `hamsa-sparkle-check.png` (400 %)
- Logs: `reference/fit-full.log`, `hamsa-fit3.log`, `frames-test.log`, `npm-test.log`, `lint.log`, `proofs-full.log`, `hamsa-verify.log`, `hamsa-cf.diff` (`reference/chitra-frames.diff`)
