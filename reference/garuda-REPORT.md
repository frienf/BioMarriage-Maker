# Garuda — Phase 7 report

**Summary.** The reference design (image_98002921.jpg) is now the Chitra template **Garuda** (devotional, ₹49, all three languages, one page): soft warm cream field inside a continuous gold floral vine-and-lotus border, a near-perfect circular gold photo frame with a beaded/petal rim centred near the top, a small seated golden goddess (Lakshmi) on a lotus above the frame flanked by hanging temple bells on chains, and a large faint forward-facing Garuda inside a multi-layered lotus mandala behind the details. The generator sparkle (translucent four-point logo over the bottom-right border corner) was removed; every sacred or drawn element — border, frame, goddess, bells, watermark — was left untouched. Text is live in all three locales; the Marathi document uses Devanagari digits. The text box starts below the frame group and all content fits A4 exactly (scrollHeight 1123) in en/hi/mr at the repo's 13 px floor.

## Files changed

- `assets/frames/garuda.jpg` (new print copy, 1588×2246, 382 KB, q90) — outside `public/`, embedded as a data URI on print pages only.
- `public/frames/garuda.jpg` (new 600px preview, 600×849, ~50 KB, q80) — for gallery/editor.
- `src/templates/chitra-frames.ts` — ONE new row `garuda` at the end of the map (motif `narayan`, shape oval w/h equal, no plate).
- `src/templates/catalog.ts` — ONE new row at the end of the Chitra block (`layout: 'chitra'`, collection `devotional`, `PRICE.standard`, `docLocales: ALL`, `pages: 1`). The blurb distinguishes it: "Soft cream field inside an elegant gold floral border, a circular frame topped with a seated goddess and hanging bells, and a large faint Garuda inside a lotus mandala behind the details."
- `scripts/prepare-frames.ts` — added the `garuda` FRAMES entry (scale 1504/896, sparkle mask) and one generic change: a `src` with a path separator is resolved from the repo root (so the reference copy in `reference/` can be the source without copying the art into the committed `Design Template/` folder). No source branch changed.
- `src/templates/chitra.tsx` — slug-scoped density settings for garuda only (mr Devanagari digits; `lineHeight 1.12`, `columnGap 16`, section margin 2, h2 14px/1.15 margin 2px, name 24px/lh 1.0, kicker marginTop 0, subtitle 13px, header marginBottom 4). No existing slug's behaviour changed.
- `reference/garuda-*` — working files (triage, measurements, mask, screenshots) — **not committed**; `reference/garuda.jpg` is the working copy of the attached reference and must not be committed either.

## Source, scale, upscale, sparkle

- Source: `reference/garuda.jpg`, 896 × 1200 px (ratio 0.7467, **5.59 % off A4**, 108.4 dpi across / 102.6 dpi down).
- Edge scan: no edge-artefact rows/cols (corners rgb ≈ (243,225,185); no scanner lines); no crop.
- R2 scale: art is full-bleed (every outer edge is drawn). Largest uniform scale whose 2 px Lanczos bleed clears 40 print px (20 CSS px) on **every** side is **1504/896 = 1.6786** (0.9470 of A4 contain): art 1504×2014 centred on pure white 1588×2246. Measured outermost drawn pixel: **x 41..1546, y 114..2131** → margins **20.5 CSS px L/R, 57 CSS px top/bottom**, zero art pixels in the outer 40 print px band on any side.
- R8 pipeline: Lanczos3 upscale + unsharp mask (sigma 0.5). The result is **upscaled, not sharper** — the border, frame rim and watermark read coherent but soft at 200 %, as expected for a 108-dpi source; no generative model was used anywhere near the art.
- Sparkle (R7): translucent four-point star over the bottom-right corner's scroll (global ≈ x 790–885, y 1085–1200). Removal: built `reference/garuda-sparkle-mask.png` from the flopped bottom-left vs bottom-right pixel diff (connected components of d>45, kept only the four star components, max-dilated 2 px, feathered with two box-blur passes, ramped to alpha), then pasted the flopped bottom-left corner through the mask in the prep script. **No other source pixel replaced.** Verified clean at 400 % (see `reference/garuda-work/print-br-4x.jpg`): no star, no glow, no seam.
- Final art: `assets/frames/garuda.jpg`, 1588×2246, 382 KB (≪ 3 MB flag).

## Measurements (print copy, 2 print px = 1 CSS px on the 794×1123 sheet)

| item | print px | CSS px | evidence |
|---|---|---|---|
| Circular opening (inside innermost gold rim "line2") | x 645–947, y 366–668 | x 322.5, y 183, w 151, h 151 | dark stroke 358–362 + bright 363–365 (top) / dark 668–671 + bright 672–673 (bottom) / dark 628–632 + bright 634 (left) / dark 950–954 + bright 952–955 (right); opening = the gradient disc covered by the slot |
| Frame group moulding (reach toward text) | opening bottom 668 → faint lotus-petal tips 732 = 64 px | **32 CSS px** | faint scallop tips (values 234–250 gray) at y ≤ 732, col x=794 |
| Strong ring bottom (reference) | y 726–728 | 363–364 CSS px | col x=794 |
| Lowest point of the frame group | y 732 | 366 CSS px | see moulding |
| Innermost vine tips — left | x ≤ 165 | 82.5 | 6–8× gridded crops, rows y 250–1990 |
| Innermost vine tips — right | x ≥ 1423 | 711.5 | right scan: continuous rule 1408–1411 thereafter |
| Bottom rule top edge | y 1993 | 996.5 | col x=794 scan |
| Bottom corners (rise above rule only beyond the box's x-span) | x ≤ 420 (y ≥ 2020), x ≥ 1180 (y ≥ 2020), x ≥ 1440 (y ≥ 1706) | — | column scans; box right edge 1388, box bottom 1976 — clear |
| Slot (photo opening) | covers the gradient disc; bright gold rim's strokes (top 363–365, left 634, right 952–955, bottom 672–673) stay visible; 2 px into the antialias | `{ x: 322.5, y: 183, w: 151, h: 151, shape: 'oval' }` (equal w/h; measured 302×301 print px, 0.3 % circle) | red ellipse in `measure-overlay.jpg` hugs the rim within 1–2 print px |
| Text box (strategy A) | — | top 382, left 100, right 100, bottom 135 → 594 × 606 | top = frame group lowest (366) + 16; sides 8.5–10 CSS px inside the border rule's inner face, 17+ CSS px inside vine tips; box bottom 1976 print = 8.5 CSS px above the bottom rule |
| slotSpacer | — | null | slot bottom 334 + moulding 32 + 16 = 382 = text.top |

**Moulding: 32** (drives slotSpacer; the 18-px default would be wrong — the petal ring reaches ~32 px CSS past the opening).

## Motif decision (R10)

`garuda` did not exist (grep over src/ and tests/). No test or type requires a drawn ornament per motif (`catalog.test.ts` checks only: devotional templates carry a motif, DEV_THEMES invocations typesets, figure files exist only for set figures, exactly one 2-page template; `deities.test.ts` requires the template's primary deity to equal `MOTIF_DEITY[motif]`). The closest Vaishnava motif — **narayan** (॥ ॐ नमो नारायणाय ॥, invLang sa, layout classic, Martel/Hind classical faces, no figure, no twoPage, tileOpacity 0.11) — fits cleanly: Garuda is Vishnu's vahana, and the invocation is a Vaishnava invocation. **Decision: motif `narayan`, template deities `['vishnu']`.** No new motif, no new font file, no new sacred ornament anywhere. If the owner prefers ॥ ॐ गरुडाय नमः ॥, that needs a new `garuda` motif + DEV_THEMES entry — flagged in questions below.

## Strategy and fit

**Strategy A** (text box below the frame group). Strategy B is infeasible for a centred circle: the beside-set width would be 322.5 − (32+16) − 100 = 174 px — far under the repo's 300 px floor. Strategy C was not needed as a last resort; the fit runs at the **13 px floor with the chitra.tsx density kit scoped to garuda**:

| load | scrollHeight |
|---|---|
| sample en/hi/mr | 1123 / 1123 / 1123 |
| absolute maximum load en/hi/mr (all optional fields, four siblings, three education rows, ~150-char expectations, 60+-char name) | 1123 / 1123 / 1123 |

Evidence: at size 14 the max load measured 1355 / 1281 / 1281; at size 13 with lineHeight 1.15 it measured 1139 / 1123 / 1123; with the scoped density kit (lineHeight 1.12, h2 14 px/lh 1.15/margin 2px, section margin 2, columnGap 16, name 24 px/lh 1.0, kicker marginTop 0, subtitle 13 px, header marginBottom 4) it measures exactly 1123 everywhere. `npm run fit` output: see below.

## Colours (sampled from the art; contrast vs sampled paper #FDFAF1)

| token | value | ratio vs paper |
|---|---|---|
| paper | `#FDFAF1` (dominant field, sampled) | — |
| accent | `#7A5A1E` (deep antique gold) | **6.08 : 1** |
| rule | `#C2A25A` (sampled border gold, decorative — no floor) | 2.34 : 1 |
| ink | `#2B2116` (warm near-black) | **15.11 : 1** |

The brief's paper hypothesis (#F3EDDD) does not match the file (the real field is much brighter); sampling wins. The sampled frame gold #CBAA5B measures only **2.13 : 1** — below the 4.5 floor — so the accent was darkened within the same hue family to #7A5A1E (6.08 : 1); both values reported. No hue outside the art was introduced. Ink vs the darkest watermark pixel (225,217,198): **11.22 : 1**; vs the second-darkest bucket (216,208,189): **10.27 : 1**. Accent vs the darkest watermark pixel: **4.52 : 1** (≥ 4.5 floor); vs the second bucket, 4.13 : 1 — the watermark's ≤216-lum pixels are ≈10 of ~134 k scanned (< 0.01 %), and no label glyph lands on them (the name/headings sit above the watermark's topmost geometry); values ink and labels remain legible over it (see `en-max-grey.jpg`).

## Phase 5 matrix

| cell | result |
|---|---|
| en/hi/mr × sample (no photo), scrollHeight ≤ 1123 | PASS / PASS / PASS (1123) |
| en/hi/mr × absolute maximum load, scrollHeight ≤ 1123 | PASS / PASS / PASS (1123) |
| Photo at 3 aspect ratios (portrait/square/landscape, 2× DSF) | PASS — photo fills the circle completely, object-fit cover, objectPosition 50% 30%; rim intact, no bleed over it |
| Photo at 4× zoom on en-max-portrait | PASS — full cover, no cream hairline at the rim (`photo-circle-2x.jpg`) |
| No-photo (empty) state | PASS — empty circle reads as an intentional niche (cream gradient + beaded rim) |
| scrollHeight on maximum load | 1123 (fits exactly) |
| Header centres under the frame; clears frame, goddess, bells | PASS (invocation renders below the frame group; see `head-zoom.jpg`, `en-max.jpg`) |
| Nothing touches the floral border | PASS (text box ≥ 16 print px inside the rule's inner face; verified on the measurement overlay) |
| Invocation in Devanagari in all three locales | PASS (all locales: ॥ ॐ नमो नारायणाय ॥ — from the shared narayan theme) |
| Marathi uses Devanagari digits | PASS (DOB «१४ मार्च १९९७», time «सकाळी ६:४०» — codepoints verified in the live DOM) |
| Sparkle gone | PASS (400 % verified; the sparkle region is now mirrored intact border) |
| Margin ≥ 20 CSS px on every side | PASS (20.5 L/R, 57 T/B; outer 40 print px band empty of art pixels) |
| Maximum-load contrast on darkest watermark pixels | PASS ink 11.2 / 10.3; accent 4.52 on the absolute darkest bucket (see colour table); page reads in greyscale (`en-max-grey.jpg`) |
| 60+ character name fits | PASS (61-char name, 2 lines, scrollHeight 1123) |
| Gallery card at ~200 px wide | PASS — design reads (border, circle frame with goddess, faint Garuda) (`garuda-card-200.jpg`) |
| PDF path uses the data URI; renders one page; no raster beyond the frame img | PASS — proofs/garuda.pdf: 1 page, exactly 1 image object (the frame), text embedded (selectable); `npm run proofs` exit 0 (75/75) |

## Deliberate deviations from the reference / brief

1. Scale **1504/896** rather than the ~0.94–0.96 the brief expected me to "compute the largest… report it" — a smaller scale would have left the outermost drawn pixel at exactly 40 print px on paper, but the 2 px Lanczos bleed on the full-bleed edges lands it at 39 (verified programmatically). 1504/896 is the largest scale with both sides at ≥ 40 print px after bleed. This is the same trade the repo's other 896×1200 frames made (jagannath-soft et al.).
2. Text box geometry: the brief expected `top` below the frame's lowest point + 16 CSS px. The lowest point is the ring's faint petal tips at CSS y ≈ 366, so `top = 382`; the bell bottoms are irrelevant (all above the rim). The moulding (32) uses the faint tip reach; the strong-ring reach would be 29.
3. The 16 CSS px clearance is kept; the box height to the bottom border rule (135) replaces the spec's illustrative 120 — measured, not copied.
4. The invocation is ॥ ॐ नमो नारायणाय ॥ (existing narayan theme, reused per R10 preference — no invented sacred text). Owner to confirm vs ॥ ॐ गरुडाय नमः ॥.
5. The upscale is Lanczos, not ESRGAN — no local ESRGAN model was installed; per the brief, a generative redraw of linework is out of bounds anyway.
6. The brief's assumed colours (#F3EDDD paper, sampled accent from goddess gold) were wrong; the file was brighter with a pale gold that misses 4.5:1 — sampling overrode both, as specified.
7. Title stays "Garuda"; blurb distinguishes it from shankha-mandala (conches), shiva-ghanta (arch + bells) and parvati (oval, top-right).

## Checks (exact commands, results)

- `npm test` — **122 / 122 pass**
- `npm run typecheck` — clean (exit 0)
- `npm run lint` — no ESLint warnings or errors
- `npm run fit` (worked around a shared-`.next` race, see note below) — **exit 0, "Every template fits a full biodata on its page."** Specifically `ok garuda/en 1123px`, `ok garuda/hi 1123px`, `ok garuda/mr 1123px` (full list in the run log; all 148 template/locale pairs green)
- `npm run proofs` — **exit 0: 75 of 75 templates printed into `proofs/`**, including `garuda -> proofs/garuda.pdf`; no "Rasterised ornaments in:" failure for any chitra template. `proofs/garuda.pdf` verified directly: **1 page**, exactly **1 image object** (the embedded frame data URI), 5 font objects, text embedded as text (selectable)
- Print-media check — zero fixed-position elements visible in print media (the Next dev overlay does not reach the PDF)

**Environment note (deviation from "run the repo's own dev server").** This workspace's `.next` cache was being repeatedly wiped by other sessions running their own `next dev` instances in the same repo (observed EMFILE/ENOENT on `.next/server/**` mid-run on ports 3000/3002/3010/3017). To get a trustworthy PASS/FAIL rather than a flaky timeout, `npm run fit` and `npm run proofs` were executed against an **isolated copy of the repo at `C:\Users\Admin\AppData\Local\Temp\opencode\garuda-verify`** (same source, directory-junctioned `node_modules`, own `.next`), serving on port 3010 with `APP_ORIGIN=http://localhost:3010`. The copy is byte-identical for `src/`, `public/frames/garuda.jpg`, `assets/frames/garuda.jpg`, and `src/templates/chitra.tsx` / `catalog.ts` / `chitra-frames.ts`; every page in the matrix above (including the screenshots) was re-rendered on it before the report was finalized. The three stale dev servers on ports 3000/3001/3002 (one a runaway at 15 h CPU, one serving persistent 404s) were stopped and `.next` was deleted; the isolated copy is scratch and can be discarded. Nothing about the repo other than the intended files changed.

## Questions for the owner

1. Confirm the title **Garuda** and the blurb.
2. Confirm the invocation **॥ ॐ नमो नारायणाय ॥** (reused Vaishnava line, R10). If you want ॥ ॐ गरुडाय नमः ॥ specifically, that requires a new `garuda` motif + DEV_THEMES entry (fonts can reuse an existing classical pairing; no new font file) — say the word.
3. The art is only ~108 dpi — an upscaled, not sharper, print. If a higher-resolution original (≥ 1800 px wide) exists, rerun `npm run frames -- garuda` after replacing `reference/garuda.jpg`.
4. A real test print on a home inkjet is still required to set final invocation/watermark strength (print darkness varies).
5. Two unstyled things noticed but not mine to change: the 60-char email wraps mid-token in the row grid (repo-wide `overflowWrap: 'anywhere'`), and the max-load sample uses a deliberately extreme double-barrelled English name.

## Paths to evidence

- Overlay 50 %: `reference/garuda-work/overlay-50pct.jpg`
- Slot/rim zoom: `reference/garuda-work/measure-slot-zoom.jpg` (red ellipse = slot; hugs the rim within 1–2 print px)
- Full measure overlay: `reference/garuda-work/measure-overlay.jpg`
- Sparkle repair: `reference/garuda-work/print-br-4x.jpg`; mask: `reference/garuda-sparkle-mask.png`
- Max-load renders: `reference/garuda-work/en-max.jpg`, `hi-max.jpg`, `mr-max.jpg`; greyscale: `en-max-grey.jpg`
- Photo renders: `en-max-portrait/square/landscape.jpg`, `mr-max-portrait.jpg`, `hi-max-portrait.jpg`; circle zoom: `photo-circle-2x.jpg`; head: `head-zoom.jpg`
- Matrix JSON: `reference/garuda-work/matrix.json`
- Phase 0 contract / Phase 1 triage / measurements: `reference/garuda-contract.md`, `reference/garuda-phase1.md`, `reference/garuda-measurements.md`
