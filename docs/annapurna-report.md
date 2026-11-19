# Annapurna — Phase 7 report

**Summary.** New chitra template `annapurna` ("Annapurna", devotional, ₹4900, en/hi/mr, 1 page) built from the owner's reference `Design Template/image_3564d7eb.jpg` (896 × 1200). It adds one prepared frame (`assets/frames/annapurna.jpg`, 1588 × 2246, outside `public/`; 600 px preview in `public/frames/`), one `CHITRA_FRAMES` row, one `TEMPLATES` row, one new motif `annapurna`, and a Marathi-numerals hook in `chitra.tsx`. No new component, `LayoutKind` or TSX file. The new motif carries the invocation `॥ ॐ अन्नपूर्णायै नमः ॥` on the existing Sura serif pairing (the Lakshmi fonts), `invLang: 'sa'`, `layout: 'classic'`, `tileOpacity: 0.11`. The Annapurna figure, the purna-kalasha watermark and the terracotta border are untouched; the only art edit was removing the generator sparkle from the bottom-right corner. Measure-on-print geometry puts the photo slot at the frame's hard inner edge (so the baked bevel shadow is covered), keeps the text box 8–179.5 CSS px inside the innermost border edge, and an absolute max-load biodata fits one page in all three locales.

## Files changed

| File | Change |
|---|---|
| `scripts/prepare-frames.ts` | New `'annapurna'` entry (at the end): `image_3564d7eb.jpg`, uniform scale 1506/896, Lanczos + light unsharp, plus new `sparkleMask` option (star-shaped connected-component mask pasted from the mirrored bottom-left corner). |
| `src/templates/motifs.ts` | `'annapurna'` appended to `MOTIFS` (the only edit in this file). |
| `src/templates/devotional-themes.ts` | New `annapurna` entry: Sura head/body/invocation, `#863F28` accent, `#FDFCF6` paper, `tileOpacity: 0.11`, invocation `॥ ॐ अन्नपूर्णायै नमः ॥`, `invLang: 'sa'`. |
| `src/templates/chitra-frames.ts` | New `annapurna` row + a full R1–R8 measurement comment (137 added lines). |
| `src/templates/catalog.ts` | One `TEMPLATES` row: devotional / chitra / `motif: 'annapurna'` / `deities: []` with an exception comment / `PRICE.standard` / `ALL` / 1 page. |
| `src/templates/chitra.tsx` | `annapurna` added to the Marathi Devanagari-digit slug list, and slug-scoped density (lineHeight 1.18, section margin 3, name 26 px / 1.1, header margin 6). |

Diff vs HEAD for these six files: 302 insertions, 12 deletions. No existing `CHITRA_FRAMES` or `TEMPLATES` row was modified, and no existing frame image was touched.

Pre-existing uncommitted work (the `aditya` and `shankha-mandala` templates' diffs — `tests/chitra-frames.test.ts`, `assets/frames/{aditya,shankha-mandala}.jpg`, `public/frames/*`, `docs/{aditya,shankha-mandala}-report.md`, `docs/plans/2026-11-05-aditya-template.md`) was present before this task and is untouched by it.

## Source, scale, sparkle

- Source: 896 × 1200 (ratio 0.746667), **5.60 % off A4** (A4 is 0.707071), 108.4 dpi by width and 102.6 dpi by height — the same source dimensions as `shankha-mandala`.
- Uniform scale **1506/896 = 1.68080**, Lanczos + light unsharp mask; the result is upscaled, not sharper — no generative upscaler was used. Art 1506 × 2017, centred on a pure white 1588 × 2246 canvas.
- **Margins:** first drawn pixel (threshold 245) at print x 42 / 1546 and y 116 / 2130 → **21 / 20.5 / 58 / 57.5 CSS px** from L / R / T / B, all ≥ 20 CSS px. Art pixels inside the 40-print-px (20 CSS px) safety band: **0 on all four sides** (`{"left40":0,"right40":0,"top40":0,"bottom40":0}`).
- **Sparkle:** a large translucent four-point star (~80 × 64 source px) sat over the bottom-right corner's boxed-diagonal motif, peaking near 30 % opacity. It was invisible to a plain white-pixel scan (an early scan of mine missed it) and was found by a 50 % overlay diff against the mirrored bottom-left corner. Removed by pasting the flopped bottom-left corner through a star-shaped mask built from the connected component of pixels differing by d > 45, dilated 2 px and blurred 1.5 px (`reference/annapurna-sparkle-mask.png`, generator `reference/annapurna-gen-sparkle-mask.mjs`). Verified clean at 3× and 6×: the current bottom-right and mirrored bottom-left corners both show only the boxed-diagonal motif (`reference/annapurna-br-check-6x.png`, `reference/annapurna-bl-check-6x.png`). The 37 pixels still differing by d > 45 between the two corners are the diagonal's orientation, not a star.
- The Annapurna figure, the purna-kalasha watermark and the terracotta border were **not retouched**. The R8 softness stop was not triggered: the owner accepted the 1.68× Lanczos upscale (option 1), and the linework is intact though soft at 200 % — the source is only ~108 dpi.

## Measurement table (print copy 1588 × 2246 → CSS px /2)

Every number below was re-measured on `assets/frames/annapurna.jpg` for this report.

| Item | Print px | CSS px | Evidence |
|---|---|---|---|
| Photo opening (pure white) | x 1008–1275, y 381–754 | x 504, y 190.5, w 134, h 187 | Strict pure-white (≥254) run through the frame centre (row 562, col 1145). |
| Slot (to the hard inner edge of the terracotta) | x 994–1294, y 360–764 | **x 497, y 180, w 150, h 202** | Row 562: terracotta (lum 86) ends at x 993, bevel 994–996, white from 1010; right side bevel 1290–1293, terracotta resumes x 1294. Col 1145: terracotta y 359 / bevel 360–362, white from ~377; bottom bevel 762, terracotta resumes y 764. Slot covers the baked inner-shadow ring (bajrangbali precedent), so no white hairline survives at 4×. |
| Frame outer hard edge | x 954–1335, y 318–805 | x 477, y 159, w 380.5, h 243.5 | Row 562: paper (lum 246) at x 952, dark at x 954, dark at x 1335, paper at x 1337. Col 1145: light y 316, dark y 318–320, dark y 803–805, light y 807. |
| Moulding (slot edge → frame outer edge) | L 40, R 41, T 42, B 41 | **L 20, R 20.5, T 21, B 20.5 → `moulding: 21`** | Largest governs, as with the sibling rows. |
| Inner border edges | L 211, R 1377, T 281, B 1964 | **L 105.5, R 688.5, T 140.5, B 982** | Band classification (dark < 200) on row 1123 and col 794: left dark 81–211 then light; right light 1248–1375 then dark 1377–1507; top light 0–157 then dark 159–280; bottom light 1846–1963 then dark 1965–2087. |
| Text box | — | top 320, right 115, bottom 149, left 115 | Clearance from the inner border edges: **L 9.5, R 9.5, T 179.5, B 8 CSS px** — all ≥ the required 8. Right edge 794 − 115 = 679; bottom edge 1123 − 149 = 974. |
| Annapurna figure bbox | x 406–715, y 320–621 | x 203–357.5, y 160–310.5 | Dark (< 215) pixels inside the cream field, windowed clear of the border and the photo frame. Figure bottom 310.5 + 10 = 320.5 ≈ text top 320 (Strategy B). |
| Photo float spacer | — | 219 × 99 | `slotSpacer` = moulding 21 + clearance 37. 794 − 115 − 115 − 219 = 345 px of line width remains beside the photo, above the 300 px floor. |
| Kalasha line under text | — | darkest grey 198 at CSS 328, 624 | Excluding the reserved photo-frame region; keeps ink at 9.23:1. |

## Motif decision (R10)

Grepped the repo for `MOTIFS`, `DEV_THEMES` and `Record<Motif>`: the consumers are `chitra.tsx` (`DEV_THEMES[f.motif]`), `devotional.tsx`, `ornaments.tsx`, `deities.ts` (`MOTIF_DEITY`) and `tests/catalog.test.ts`. A new motif `annapurna` was added because no existing motif carries an Annapurna/Parvati grain-giving invocation, and inventing a sacred text was out of scope. **Owner confirmation is required** for `॥ ॐ अन्नपूर्णायै नमः ॥` (see Questions). `deities: []` is used with an exception comment: Annapurna (Parvati's grain-giving form) has no deity category in the catalogue yet — the same pattern `jagannath-mandir` already uses.

The R10 ornament-test trigger did **not** fire: the spec requires an ornament test for every motif only under conditions annapurna does not meet (no two-page layout, no figure flag, `tileOpacity` 0.11 sits inside the 0.10–0.12 band, and the invocation renders correctly in Devanagari in all three locales). R11 duplicate check passed — no existing motif, theme or frame duplicates this art.

## Text box strategy and fit

Strategy **B**: the box starts 10 px below the figure's lowest painted pixel (y 310.5 → 320), so the header (invocation, kicker, name) centres under the Annapurna figure; `slotSpacer` (float right) reserves the rectangular frame beside the head and the `clear:both` body starts below it.

Strategy A (top = frame bottom + 16 = 418.5, set 424) overflowed the absolute maximum load by **126 / 108 / 121 px** in en / hi / mr. Strategy B at `size: 14` still overflowed by up to 22 px, so `size: 13` — the repo's floor, permitted because `npm run fit` shows it is needed — with slug-scoped density in `chitra.tsx` (lineHeight 1.18, section margin 3, name 26 px / 1.1, header margin 6). This is the same pattern already used for `aditya`, `simha` and `shankha-mandala`, and it is not a below-floor shrink.

Absolute max load **and** a 68-character name both measure exactly **1123 px in en / hi / mr**.

## Colours and contrast

| Token | Value | vs paper `#FDFCF6` | Note |
|---|---|---|---|
| `paper` | `#FDFCF6` | — | Dominant bright field of the art. |
| `accent` | `#863F28` | **7.42 : 1** | Terracotta sampled from the border. |
| `rule` | `#A05A32` | **5.10 : 1** | 1 px heading accent rule. |
| `ink` | `#2B2116` | **15.34 : 1** | Warm near-black; the art's own darkest line is too light for values. |

No hue was introduced that is not in the art. Contrast was measured **per glyph against the real background** using a two-render method (`reference/annapurna-contrast.cjs`): the page is screenshotted normally and again with every text colour forced transparent, so the background behind each glyph is the untouched paper, watermark or tint band rather than glyph antialiasing.

| Locale | Worst accent (floor 4.5) | Worst ink (floor 7.0) |
|---|---|---|
| en | **4.78 : 1** ("Phone") | **10.10 : 1** |
| hi | **4.84 : 1** ("संपर्क") | **10.05 : 1** |
| mr | **4.71 : 1** ("अपेक्षा") | **9.91 : 1** |

All three locales clear both floors, and the greyscale render stays legible. A single-render "darkest pixel in the text box" gives a misleading 4.46:1 for accent (and 1.99:1 against the reserved photo frame's edge) because those pixels are background the text never overlaps — the per-glyph figures above are what a reader actually sees.

## Phase 5 matrix

| Check | Result |
|---|---|
| Locales × photo/no photo (6 renders, 794 × 1123) | scrollHeight 1123 in every case; invocation `॥ ॐ अन्नपूर्णायै नमः ॥` renders in Devanagari in en / hi / mr; nothing over the border. |
| Max load (all optional fields, four siblings, three education rows, ~150-char expectations, 68-char name) | en 1123, hi 1123, mr 1123; longname en/hi/mr 1123. |
| Photo at portrait / square / landscape | All three cover the frame with no white rim (confirmed at 4× in `reference/annapurna-shots/photo-*.png`). |
| No-photo state | The pure-white opening inside the beveled terracotta frame reads as an intentional empty portrait frame. |
| Contrast under text | Worst accent 4.71:1, worst ink 9.91:1 across locales; greyscale legible (`reference/annapurna-shots/sheet-greyscale.png`). |
| Sparkle | Gone — both corners show only the boxed-diagonal motif at 6×. |
| Margin | 21 / 20.5 / 58 / 57.5 CSS px from L / R / T / B; 0 art pixels inside the 40-print-px band. |
| Gallery card at 200 px | `reference/annapurna-shots/gallery-card.png` reads as this design (Annapurna, ₹49, Devotional). |
| PDF path | `proofs/annapurna.pdf`, 394,577 bytes, 1 raster XObject for 1 `<img>` (limit 2) — **no rasterised ornament**. |
| Marathi numerals | Devanagari digits throughout (१४ मार्च १९९७, सकाळी ६:४०, २०२०) — `reference/annapurna-shots/sheet-mr.png`. |
| `npm run fit` | `annapurna/en|hi|mr` all 1123 px (run through `reference/fit-one.cjs`, same measurement as `scripts/fit-check.ts`). **Full run blocked — see Pre-existing blockers.** |
| `npm run proofs` | `proofs/annapurna.pdf` generated with the identical logic and raster gate. **Full run blocked — see Pre-existing blockers.** |
| `npm run frames:check` | Green; **39/39** chitra frames including annapurna. |
| `npm test` | **70/70** pass. |
| `npm run lint`, `npm run typecheck` | Clean. |
| `npm run brand` | Green ("Both brand artifacts verified"). |

## Phase 6

Overlay at 50 % blending (`reference/annapurna-overlay.jpg`) and the side-by-side (`reference/annapurna-side-by-side.jpg`) agree: the terracotta border, the Annapurna figure, the purna-kalasha watermark and the photo frame register pixel-for-pixel with the source, and the photo sits inside the drawn frame (slot at the hard inner edge, covering the bevel shadow). One loop was enough; no other discrepancy was found.

## Deliberate deviations

1. **`size: 13` + slug-scoped dense settings** (lineHeight 1.18, section margin 3, name 26 px / 1.1, header margin 6). The absolute max load cannot fit at 14 px (overflow 108–126 px at Strategy A, up to 22 px at Strategy B). 13 px is the repo spec's floor, and the same pattern is already used for `aditya`, `simha` and `shankha-mandala`.
2. **Slot extended past the pure-white opening to the terracotta edge** (150 × 202 CSS instead of the 134 × 187 pure-white run), per the repo rule that the slot is measured at the hard inner edge so the photo covers the baked inner shadow. This eliminated a white hairline visible at 4×.
3. **New motif rather than reusing an existing one.** `motifs.ts` gained one entry. No existing row, theme or motif was edited.
4. **`deities: []` with an exception comment** — Annapurna has no deity category yet; the same pattern `jagannath-mandir` uses.
5. **No per-frame test added to `tests/chitra-frames.test.ts`**: the generic tests already cover this row (print size, preview width, slot/text inside the sheet, contrast, size 13–14.5). The only change in that file is the pre-existing `aditya` test from earlier uncommitted work.
6. **`sparkleMask` added to `scripts/prepare-frames.ts`** — a new, general option (the existing `sparkleFeather` path could not express a star-shaped mask). It does not change the behaviour of any other frame entry.

## Pre-existing blockers (not caused by this work)

Two repo gates cannot complete at HEAD, both confirmed present before this task and in files this task did not touch:

1. **`npm run fit` and `npm run proofs` stall at `t2-green-lotus`.** `src/templates/t2-green-lotus.tsx:21`, `t3-murugan-vel.tsx:24` and `t4-stone-arch.tsx:25` hard-code `src="/Design Template/image_….jpg"`, but there is **no `public/Design Template`** directory (only `public/{brand,frames,home-page-screenshot.png}`), so those images 404, `[data-print-ready]` never flips to `true`, and the PDF render times out. Confirmed at HEAD: `git log -1` shows `t2-green-lotus.tsx` last touched by commit `56cc142`, `git diff HEAD` on it is empty, and `Test-Path 'public/Design Template'` is `False`. `npm run proofs` therefore reaches `t1-lakshmi-elephants` and then fails on `t2`; `npm run fit` fails the same way. annapurna was proven separately with `reference/fit-one.cjs` and `reference/one-proof.cjs`, which use the exact same measurement and PDF logic restricted to one slug.
2. **`npm run motion` has 3 colourway failures unrelated to this work.** `scripts/motion-check.ts:60` and `:80` hard-code four colourways, but `SWATCHES.kumkum` already has **five** entries at HEAD (verified with `git show HEAD:src/templates/catalog.ts` — `motion-check.ts` is unmodified). The failing details also vary between runs (`1,0,0,0` vs `1,0,0,0,0`), and the check's own reported values (`0,0,1,0`) are the correct landing state — a read-before-settle race on top of the off-by-one count. All 3 failures are on `/en/templates/kumkum`, a page this task never touched.

## Questions for the owner

1. Confirm the name **"Annapurna"** and the invocation `॥ ॐ अन्नपूर्णायै नमः ॥` (it follows the reference art; it is not taken from an existing repo motif).
2. Is a higher-resolution original available? At 896 px wide the print copy is a 1.68× upscale (about 108 dpi) — acceptable but soft at 200 %, and a re-run of `npm run frames -- annapurna` after the source is replaced would sharpen the rope texture and the kalasha linework.
3. Please run one real test print. The terracotta border's rope texture and the faint kalasha watermark are at the limit of a home inkjet, and the warm cream field deepens slightly on paper.

## Evidence paths

- Source: `reference/annapurna.jpg` (copy of `Design Template/image_3564d7eb.jpg`)
- Print copy: `assets/frames/annapurna.jpg`; preview: `public/frames/annapurna.jpg`
- Sparkle: `reference/annapurna-sparkle-mask.png` (+6× variants), generator `reference/annapurna-gen-sparkle-mask.mjs`, repair previews `reference/annapurna-br-{src-4x,repaired,repaired-cc-6x,final-3x}.jpg`, mirror comparison `reference/annapurna-br-bl-vs-br.jpg`, corner diff `reference/annapurna-br-diff.jpg`
- Corner re-verification for this report: `reference/annapurna-br-check-6x.png`, `reference/annapurna-bl-check-6x.png`
- Overlay: `reference/annapurna-overlay.mjs` → `reference/annapurna-overlay.jpg`; side-by-side `reference/annapurna-side-by-side.jpg`
- Renders: `reference/annapurna-shots/{sheet-en,sheet-hi,sheet-mr,sheet-greyscale,photo-portrait,photo-square,photo-landscape,slot-4x,gallery-card}.png`
- Max load: `reference/annapurna-max-browser.cjs`, `reference/annapurna-max-check.{cjs,ts}`, `reference/annapurna-longname-{en,hi,mr}.html`
- Contrast (two-render): `reference/annapurna-contrast.cjs`
- Fit / proof harnesses: `reference/fit-one.cjs`, `reference/one-proof.cjs`, `reference/annapurna-verify.cjs`
- Output: `proofs/annapurna.pdf` (394,577 bytes, raster gate PASS)
