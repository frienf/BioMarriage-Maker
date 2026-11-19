# Shankha Mandala — Phase 7 report

**Summary.** New chitra template `shankha-mandala` ("Shankha Mandala", devotional, ₹4900, en/hi/mr, 1 page) built from the owner's reference `Design Template/image_8dae3b9.jpg` (896 × 1200). It adds one prepared frame (`assets/frames/shankha-mandala.jpg`, 1588 × 2246, outside `public/`; 600 px preview in `public/frames/`), one `CHITRA_FRAMES` row, one `TEMPLATES` row, and a Marathi-numerals hook in `chitra.tsx`. No new component, `LayoutKind` or motif: the frame reuses the existing `shankha` motif (`॥ ॐ नमो नारायणाय ॥`, `invLang: 'sa'`, Martel/Hind, `MOTIF_DEITY = vishnu`). Twin golden conches, the lotus-petal ring, the floral border and the lotus mandala are untouched; only the generator sparkle was rebuilt from the mirrored bottom-left corner. Measure-on-print geometry puts the oval 1.5 px inside the inner glow on all four sides, the text box clears the inner gold rule, and an absolute max-load biodata fits one page in all three locales.

## Files changed

| File | Change |
|---|---|
| `scripts/prepare-frames.ts` | New `'shankha-mandala'` entry (at the end): `image_8dae3b9.jpg`, sparkle `{x:802,y:1104,w:76,h:76}` feather 10, scale 1506/896, white canvas, 1588 × 2246, sharpen. Existing entries untouched. |
| `src/templates/chitra-frames.ts` | New `'shankha-mandala'` row at the end with measured geometry and sampled colours. Existing rows untouched. |
| `src/templates/catalog.ts` | New `'shankha-mandala'` `TEMPLATES` row at the end (collection `devotional`, layout `chitra`, motif `shankha`, deities `['vishnu']`, price `PRICE.standard`, locales `en/hi/mr`, pages 1). Blurb lists what is visible. |
| `src/templates/chitra.tsx` | `shankha-mandala` added to the Marathi-numerals condition; dense, slug-scoped type settings (lineHeight 1.2, header marginBottom 6, name 22 px/1.05, subtitle 13 px, section marginBottom 2, heading 14 px/2+1, columnGap 20) in the existing `aditya`/`simha` pattern. No geometry hard-coded in JSX. |
| `assets/frames/shankha-mandala.jpg` | New print copy, 1588 × 2246, 451 KB (under the 3 MB flag), sRGB JPEG q90. |
| `public/frames/shankha-mandala.jpg` | New preview, 600 × 849, 51 KB. |
| `reference/shankha-mandala.jpg` | Copy of the source, kept outside `destination` folders for evidence; not committed. |

Pre-existing uncommitted work (the previous `aditya` template's diff: `src/templates/motifs.ts`, `src/templates/devotional-themes.ts`, `tests/chitra-frames.test.ts`, `assets/frames/aditya.jpg`, `public/frames/aditya.jpg`, `docs/aditya-report.md`) was present before this task and is untouched by it.

## Source, scale, sparkle

- Source: 896 × 1200 (ratio 0.746667), **5.60 % off A4**, 108.4 dpi by width and 102.6 dpi by height.
- Uniform scale **1506/896 = 1.68080 (94.8 % of the A4 contain size)**, Lanczos + light unsharp mask; the result is upscaled, not sharper — no generative upscaler was used. Art 1506 × 2017, centred at print (41, 115) on pure white.
- Outermost drawn pixel (threshold 245) starts at print x=39 / x=1550 and y=112 / y=2132, i.e. **20.5 CSS px** from every edge; the old 41 px strip left/right, 115 px top, 114 px bottom are pure white (0 art pixels inside 40 print px except six antialiasing pixels, all ≥ 245).
- Sparkle: source bbox x 816–863, y 1120–1166. Repaired with a feathered mirror of the bottom-left corner (`sparkleFeather: 10`). In the repaired print region (plate x 1369–1537, y 1947–2115) there are **0 bright low-saturation pixels** in 28,224; a side-by-side of the repair against the mirrored bottom-left shows no seam at 4×.
- Fine gold vines and petal ring at 200 % are soft (the source is 108 dpi) but intact — no smearing or linework redrawn; the R8 stop was not triggered. Conches, ring, border and mandala were not retouched.

## Measurement table (print copy 1588 × 2246 → CSS px /2)

| Item | Print px | CSS px | Evidence |
|---|---|---|---|
| Slot (inside the innermost gold rim) | x 667–923, y 334–590 | x 333.5, y 167, w 128, h 128 | Row 460: opening glow x 679→911; col 794: glow y 346→579. Diameter 256 print px. The slot is 1.5 px inside the opening on each side (the antialiased inner edge), covering the whole glow. |
| Petal-ring reach (moulding) | x 613–976, y 281–644 | x 306.5–488, y 140.5–322 | Gold mask bbox. Reach past the slot: left 27, right 26.5, top 26.5, bottom 27 → `moulding: 28` (rounded up half a pixel, as with the sibling rows). |
| Left conch | x 470–575, y 379–543 | x 235–287.5, y 189.5–271.5 | Gold mask bbox, x 420–600 window. |
| Right conch | x 1013–1118, y 379–544 | x 506.5–559, y 189.5–272 | Gold mask bbox, x 980–1160 window. |
| Inner gold rule | x 176, x 1408, y 249, y 1997 | x 88, x 704, y 124.5, y 998.5 | Source x 81–82 / 813–814, y 79–80 / 1119–1120 (row 600 / col 400 probes), scaled by 1.68080 and offset. |
| Text box | — | left 98, right 99, top 339, bottom 133 | Top = slot bottom 295 + moulding 28 + 16 clearance (Strategy A). Sides 8 px inside the rule's inner face (88→98, 704→695). Bottom 8 px above the inner face (990 vs 998.5). |
| Mandala (watermark) | — | x 140–637, y 343–886 | Darker-than-local-background mask; the text sits over it and the legend area is dark gold (darkest `#CFB17C` under a value). |

## Motif decision (R10)

Grepped the repo for `MOTIFS`, `DEV_THEMES` and `Record<Motif>`: the consumers are `chitra.tsx` (`DEV_THEMES[f.motif]`), `devotional.tsx`, `ornaments.tsx` (re-export), `deities.ts` (`MOTIF_DEITY` — already maps `shankha: 'vishnu'`), `tests/catalog.test.ts` (icon glyph coverage is the only motif-sensitive test) and the catalog tests. **Option 1 held**: the existing `shankha` motif supplies the auspicious invocation `॥ ॐ नमो नारायणाय ॥` with Devanagari fonts (Martel head, Hind body), so it is used unchanged. No new motif, no new ornament, no sacred inventing. `deities.test.ts` confirms the catalogue row's primary deity (`vishnu`) equals `MOTIF_DEITY.shankha`.

## Text box strategy and fit

Strategy **A**: the box starts below the lowest petal (slot bottom 295 + moulding 28 + 16 = 339), so the header centres under the circular frame with no float spacer (`slotSpacer` returns null). Text area 597 × 651 px. `size: 13` (plan C) — the only size that fits the absolute max load: at 14 it clips by 182 / 131 / 131 px (en / hi / mr); at 13 with the slug's dense settings it fits exactly (scrollHeight 1123 in all three locales, `npm run fit` green for `shankha-mandala/en|hi|mr`). This is the repo spec's floor, not a below-floor shrink.

## Colours and contrast

| Token | Value | Ratio vs paper `#E7D3AB` | Ratio vs darkest field | Note |
|---|---|---|---|---|
| `paper` | `#E7D3AB` | — | — | Median of the text zone in the art. |
| `accent` | `#5E3F10` | **6.52 : 1** | 4.70 : 1 (en, `#D1B180` under "Brother") | Darkened from the conch's deep gold `#82622D` (3.83 : 1) within the same hue. |
| `rule` | `#A0783C` | 2.73 : 1 | — | 1 px heading accent rule; sampled inner gold `#B79862` darkened. |
| `ink` | `#2B2116` | **10.74 : 1** | 7.57 : 1 (en, `#CFB17C` under the address) | The art's darkest line (`#796230`, 4.24 : 1) was too light for values; the repo's warm near-black is used. |

No hue was introduced that is not in the art. Ratios were measured per line rectangle on the max-load render: the accent minimum across locales is en 4.70 : 1 (hi/mr 4.86 : 1) and the ink minimum is en 7.57 : 1 (hi/mr 8.00 : 1), so the darkest mandala line under any text still clears 4.5 : 1, and the page reads in greyscale.

## Phase 5 matrix

| Check | Result |
|---|---|
| Locales × photo/no photo (6 renders, 794 × 1123) | scrollHeight 1123 in every case; invocation `॥ ॐ नमो नारायणाय ॥` renders in Devanagari in en / hi / mr; header top 339 (17 px below the lowest petal tip at 322); heading/photo cleared; nothing over the border. |
| Max load (all optional fields, four siblings, three education rows, ~150-char expectations, 60+ character name) | en scrollHeight 1123 (body bottom 988), hi 1123 (bottom 955), mr 1123 (bottom 955). |
| Photo at portrait / square / landscape | 0 / 360 beige pixels on the inner clip ring for all three; petals never covered; 4× crops show the photo reaching the rim. |
| No-photo state | Beige opening inside the gold rim reads as an intentional empty lotus-framed circle. |
| Contrast under text | Min ink 7.57 : 1, min accent 4.70 : 1 against the darkest mandala line; greyscale render remains legible. |
| Sparkle | Gone — 0 sparkle pixels in the repaired region; mirror comparison shows no seam. |
| Margin | Outermost drawn pixel 20.5 CSS px from every edge. |
| Gallery card at 200 px | `reference/shankha-card-200.jpg` still reads as this design (twin conches, petal ring, gold border, mandala). |
| PDF path | `proofs/shankha-mandala.pdf` is 1 page, 1 image object (the frame data URI), 484,772 bytes — no rasterised ornament. |
| `npm run fit` | Green; `shankha-mandala/en|hi|mr` all 1123 px. |
| `npm run proofs` | Green; 66 of 66 templates printed. |
| `npm run frames:check -- shankha-mandala` | Green ((a) long about overflows, (b) unbroken value wraps, (c) long name not under photo); side-by-side at `proofs/compare/shankha-mandala.png`. |
| `npm test` | 70/70 pass. |
| `npm run lint`, `npm run typecheck` | Clean. |

## Phase 6

Overlay at 50% blending (`reference/shankha-overlay-50pct.jpg`) and a 4× slot comparison (`reference/shankha-slot-compare-4x.jpg`) agree: the border, conches, petal ring and mandala register pixel-for-pixel with the source, and the photo sits inside the drawn rim (1.5 px inside the glow on all sides, within the 1.5 px exit rule). One loop was enough; no other discrepancy was found.

## Deliberate deviations

1. **`size: 13` + slug-scoped dense settings** (name 22 px, lineHeight 1.2, section margin 2, heading 14 px, columnGap 20). The absolute max load cannot fit a 651 px-tall text box at 14 px (overflow 131–182 px). The repo spec's floor is 13 px, and the same pattern is already used for `aditya` and `simha`. All other sections render (family, horoscope, expectations do not vanish).
2. **The source's bottom floral band is cropped by the source edge** (the brief's R1 said a continuous border on all four sides). Hard rule 3 forbids reconstructing art, so the cropped band is kept as drawn. Note the gold rule itself is complete at the bottom (y 998.5 < 1070.5).
3. **Slot 128 px instead of the measured 127 px opening** (0.5 px per side inside the antialiased inner edge) so no beige hairline survives at 400 %. Within tolerance.
4. **No per-frame test added to `tests/chitra-frames.test.ts`**: the generic tests already cover this row (print size, preview width, slot/text inside the sheet, contrast, size 13–14.5). No existing test or row was edited.
5. **Transient scaffolding used and removed**: `src/app/print/debug-max/[slug]/page.tsx` (max-load harness) and the staged `public/Design Template/*.jpg` copies (needed only because `t2`/`t3`/`t4` reference art from a path with a space that is not published, which otherwise makes those print pages never ready) were deleted after the run; t2/t3/t4 keep their existing behaviour.

## Questions for the owner

1. Confirm the name **"Shankha Mandala"** and the invocation `॥ ॐ नमो नारायणाय ॥` (borrowed from the existing `shankha` motif).
2. Is a higher-resolution original available? At 896 px wide the print copy is a 1.68× upscale (about 108 dpi) — fine at 200 % but soft, and a re-run of `npm run frames -- shankha-mandala` after the source is replaced would sharpen the gold vines.
3. The source's bottom floral band is cropped at the edge; is a full-page version available, or should this be kept as drawn?
4. Please run one real test print: the mandala lines and the light gold rule are at the limit of a home inkjet, and the paper's warm beige deepens a little on paper.

## Evidence paths

- Source: `reference/shankha-mandala.jpg` (copy of `Design Template/image_8dae3b9.jpg`)
- Print copy: `assets/frames/shankha-mandala.jpg`; preview: `public/frames/shankha-mandala.jpg`
- Measurement overlay: `reference/shankha-measure-overlay.jpg`; overlay with reference: `reference/shankha-overlay-50pct.jpg`; slot 4×: `reference/shankha-slot-compare-4x.jpg`
- Sparkle repair 4× vs mirror: `reference/shankha-sparkle-after-vs-mirror-4x.png`; photo ring 4× crops: `reference/shankha-photo-*-4x.png`
- Sample / max-load renders: `reference/shankha-sample-{en,hi,mr}{,-photo}.jpg`, `reference/shankha-max-audit-{en,hi,mr}{,-grey}.jpg`; gallery card: `reference/shankha-card-200.jpg`
- Command outputs: `reference/fit-out.txt`, `reference/proofs-out.txt`, `reference/test-out.txt`
