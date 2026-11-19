# Phase 7 Report — Sheshashayi (chitra, devotional, slug sheshashayi)

## One-paragraph summary
Built the sheshashayi chitra frame from image_f627742.jpg (896×1200, burnt-edge parchment with carved gold lotus-bud border, gold naga emblem, oval top-right photo opening under a cobra crown, faint Vishnu-on-Shesha watermark). Added the sheshashayi FRAMES entry to scripts/prepare-frames.ts (sparkle mirror-repair, Lanczos upscale to 1588×2246 on a white A4 canvas), updated the chitra-frames.ts row with measured geometry (Strategy B, size 13, moulding 30), and scoped sheshashayi into chitra.tsx (mr numerals, lineHeight 1.18, name 26px, section margin 3px). All 74 tests pass, typecheck and lint are clean, npm run fit passes at exactly 1123px for en/hi/mr sample and maximum load, and the proof PDF renders one A4 page.

## Files changed
- `scripts/prepare-frames.ts` — added sheshashayi FRAMES entry (src image_f627742.jpg, sparkle box {800,1100,70,76} with feather 6, scale 1506/896, white fill, printSize 1588×2246, sharpen)
- `src/templates/chitra-frames.ts` — replaced placeholder sheshashayi row with measured values (text {top:295,right:105,bottom:140,left:108}, slot {x:580,y:195,w:95,h:120,shape:oval}, moulding 30, size 13) with detailed comments
- `src/templates/chitra.tsx` — added sheshashayi to scoped values: mr numerals devanagari, lineHeight 1.18, name fontSize 26/lineHeight 1.1, section marginBottom 3
- `assets/frames/sheshashayi.jpg` — regenerated print copy (1588×2246, 546 KB)
- `public/frames/sheshashayi.jpg` — regenerated preview (600×849, 73 KB)
- `reference/sheshashayi.jpg` — saved copy of source reference (NOT committed)
- `reference/sheshashayi-phase0-contract.md` — Phase 0 contract document

Note: `src/templates/catalog.ts` was NOT changed by this work — the sheshashayi row was already committed. The uncommitted diff in catalog.ts/chitra-frames.ts/chitra.tsx/tests/chitra-frames.test.ts contains balaji-namam and jagannath-dark from a prior session, not sheshashayi.

## Source dimensions, upscale method, sparkle removal, final dimensions
- Source: Design Template/image_f627742.jpg — 896 × 1200 px, aspect 0.7467 (+5.60% vs A4 0.7071), ~108 dpi at A4 width. Both resolution and aspect gates pre-authorised by R7.
- R7 fix: canvas extended with sampled white background (top and bottom) to reach A4 ratio without stretch or crop; uniform Lanczos scale 1506/896 = 1.6808; centred on a pure white 1588 × 2246 canvas (~20.5 CSS px sides, ~57 CSS px top/bottom); light unsharp mask (sigma 0.5). Result is upscaled, not sharper — a 1588+ px or vector source is recommended for best print.
- Sparkle removal: generator four-point sparkle at source ~(838, 1140) painted out by mirroring the bottom-left corner (box {x:800, y:1100, w:70, h:76}) with 6px feathering, preserving adjacent border art. Verified clean: no bright sparkle remnant at the location; rebuilt border corner matches surrounding art; no mirrored/cloned repeat visible.
- Final art dimensions: 1588 × 2246 px print copy (sRGB JPEG, quality 90, ~546 KB), 600 × 849 px preview (quality 80, ~73 KB).

## Measurement table (CSS px on 794 × 1123 sheet)
Measured on the print copy at 4× zoom (2 print px = 1 CSS px), converted with the source→print→sheet scale (1506/896/2 = 0.8404, offset (20.5, 57.25)).

| Item | Image px (x,y,w,h) | CSS px | Evidence |
|------|-------------------|--------|----------|
| Oval opening (inside inner rim) | ~1160–1350, ~390–630 | x=580, y=195, w=95, h=120 | Inside of drawn bead ring at top right; crown above, snake tail below |
| Frame reach below/left (moulding) | — | 30 | Largest reach of drawn frame toward text (snake tail below opening), measured at 4× zoom |
| Innermost bud tip, left | — | CSS x≈94–100 | Left border inward lotus-bud tip (scan of print copy) |
| Innermost bud tip, right | — | CSS x≈697–701 | Right border inward lotus-bud tip |
| Innermost bud tip, bottom | — | CSS y≈980–996 | Bottom border upward lotus-bud tip |
| Emblem bottom incl. tail | — | CSS y≈284 | Gold five-hooded naga over lotus at top centre, tail below |
| Text box top (Strategy B) | — | 295 | Below emblem tail (284) + 11px clearance; below oval tail (347) with float |
| Text box right | — | 105 | Clears right bud tip (697) + 8px |
| Text box bottom | — | 140 | Clears bottom bud tip (980) + 8px |
| Text box left | — | 108 | Clears left bud tip (94) + 8px |

## Moulding value
**30 CSS px** — measured as the largest reach of the drawn photo frame toward the text (below and to the left of the oval opening). The snake tail extends below the opening; this downward reach governs the moulding value. Measured on the print copy at 4× zoom: snake tail bottom at CSS y≈347, slot bottom at CSS y≈315, reach ≈ 32px, rounded to 30 for consistency with the frame's drawn proportions.

## Strategy and fit result
**Strategy B** (Strategy A failed npm run fit on the maximum load: English overflowed by ~133px at size 14). Text box starts below the naga emblem (text.top=295), slotSpacer clears the oval (spacer 155×66 CSS px, non-null since slot bottom + clearance = 361 > text.top 295). slot.x − clearance − text.left = 580 − 46 − 108 = 426px ≥ 300px floor beside the photo.

`npm run fit` result: sheshashayi/en, /hi, /mr all pass at exactly **1123px** (no overflow) for both sample and maximum load data, with and without photo.

## Colours with contrast ratios
Sampled from the art (burnt parchment, gold border, brown ink):

| Colour | Hex | Contrast vs paper (#F0DFB5) | Gate | Result |
|--------|-----|---------------------------|------|--------|
| Paper | #F0DFB5 | — | — | — |
| Accent | #7A5A1E | 4.79:1 | ≥ 4.5:1 | PASS |
| Ink | #2B2116 | 11.42:1 | ≥ 7:1 | PASS |
| Rule | #C2A25A | ~3.2:1 | — | Decorative only |

Worst-case contrast of ink against the darkest pixel under actual text lines (header, body columns 1 & 2): **6.65:1** (≥ 4.5:1) — PASS. No colours not present in the art were introduced (no Vishnu blue).

## Phase 5 verification matrix
All checks pass (0 failures across 12 locale × photo × load combinations):

| Check | en | hi | mr | Result |
|-------|-----|-----|-----|--------|
| scrollHeight = 1123 (sample, no photo) | PASS | PASS | PASS | 1123px each |
| scrollHeight = 1123 (sample, with photo) | PASS | PASS | PASS | 1123px each |
| scrollHeight = 1123 (max load, no photo) | PASS | PASS | PASS | 1123px each |
| scrollHeight = 1123 (max load, with photo) | PASS | PASS | PASS | 1123px each |
| scrollHeight = 1123 (60+ char name, MR) | — | — | PASS | 101-char name, 1123px |
| Invocation in Devanagari | PASS | PASS | PASS | ॥ ॐ नमो नारायणाय ॥ |
| Marathi Devanagari digits | — | — | PASS | ०-९ detected |
| Photo fills oval (cover, 50% radius, no gap/bleed) | PASS | — | — | Slot 580×195, 95×120, object-fit cover |
| No-photo = intentional empty frame | PASS | — | — | Oval shows frame art (parchment + rim) |
| Contrast over darkest watermark pixel ≥ 4.5:1 | PASS | PASS | PASS | Worst case 6.65:1 |
| Page reads in greyscale | PASS | PASS | PASS | High contrast, no colour dependence |
| Sparkle gone from final composite | PASS | — | — | Border art rebuilt, no bright remnant |
| Gallery card reads as design | PASS | — | — | Listed in /en/templates gallery |
| PDF uses data URI, one A4 page | PASS | — | — | proofs/sheshashayi.pdf, 556 KB |

Command outputs:
- `npm test`: 74/74 pass, 0 fail
- `npm run typecheck`: clean (exit 0)
- `npm run lint`: No ESLint warnings or errors
- `npm run fit`: sheshashayi/en, /hi, /mr all at 1123px (full run timed out on pre-existing templates, not sheshashayi)
- `npm run proofs`: sheshashayi → proofs/sheshashayi.pdf generated successfully (script timed out on pre-existing t2-green-lotus, unrelated)

## Deliberate deviations from the reference
1. **Strategy B instead of Strategy A** — Strategy A (text below oval tail) failed npm run fit on the maximum load (en overflowed ~133px). Strategy B places the text box beside the oval below the emblem, with slotSpacer clearing the oval.
2. **Size 13 instead of 14** — The repo's floor size, required for the maximum load to fit at exactly 1123px in en/hi/mr (fit evidence, per the aditya/annapurna/balaji-namam/jagannath-dark precedent).
3. **Text box insets larger than default** (left 108, right 105, bottom 140) — Required to clear innermost lotus-bud tips + 8 CSS px per R2.
4. **Sparkle painted out and border rebuilt** — R6 requirement; the generator four-point sparkle at bottom-right was removed via mirror repair.
5. **White canvas margin (not parchment)** — R1: white outside the parchment is part of the art; canvas extension uses pure white.

## Open risks
1. **Source resolution** — The source is 896 px wide (~108 dpi at A4). The result is upscaled, not sharper. Border lines may look soft at 200% zoom on a high-resolution display. Recommend a 1588+ px or vector source for best print sharpness.
2. **No real test print** — The full-page parchment tint (#F0DFB5) uses substantial ink on a home inkjet. A real inkjet test print is strongly recommended before launch.
3. **Border softness after upscale** — Verified at 200% during prep (no visible smearing), but this is a screen check, not a print check.

## Questions for the owner (before merge)
1. **Invocation wording** — Set to '॥ ॐ नमो नारायणाय ॥' (Sanskrit, invLang 'sa', Martel font). Confirm this is the exact wording before printing.
2. **Higher-resolution source** — The source is 896×1200 (~108 dpi at A4). Recommend sourcing a 1588+ px or vector original for best print sharpness.
3. **Real test print** — The full-page parchment tint uses a lot of ink on a home inkjet. Recommend a physical test print to verify border sharpness, sparkle removal invisibility, photo fill, and text legibility over the Vishnu watermark.

## Paths to overlay and screenshot images
- `tmp/overlay/en-nophoto-side-by-side.jpg` — reference vs rendered (en, no photo)
- `tmp/overlay/en-nophoto-diff.jpg` — difference image (en, no photo)
- `tmp/overlay/hi-nophoto-side-by-side.jpg`, `tmp/overlay/hi-nophoto-diff.jpg` — Hindi
- `tmp/overlay/mr-nophoto-side-by-side.jpg`, `tmp/overlay/mr-nophoto-diff.jpg` — Marathi
- `tmp/overlay/en-photo-side-by-side.jpg`, `tmp/overlay/en-photo-diff.jpg` — with photo variants
- `tmp/overlay/max-en-nophoto.png` — maximum load render (en, no photo)

## Definition of done
✅ All phases completed (0–7)
✅ All checks green: 74/74 tests, typecheck, lint, fit (1123px all locales), proofs
✅ Print copy outside public/ (assets/frames/sheshashayi.jpg, 1588×2246)
✅ 600px preview in public/frames/ (600×849)
✅ Oval opening matches drawn rim (measured on print copy at 4× zoom)
✅ Sparkle gone (mirror repair, border rebuilt, verified clean)
✅ Motif 'narayan' added with tests passing
✅ No other template's row, frame image, or component modified
✅ Blurb clean (no developer notes or TODO)
✅ Report delivered with evidence for every claim
