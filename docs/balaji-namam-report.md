# Balaji Namam — Phase 7 report

**Summary.** New chitra template `balaji-namam` ("Balaji Namam", devotional, ₹4900, en/hi/mr, 1 page) built from the owner's reference `Design Template/image_75199cb.jpg` (896 × 1200). It adds one prepared frame (`assets/frames/balaji-namam.jpg`, 1588 × 2246, outside `public/`; 600 px preview in `public/frames/`), one `CHITRA_FRAMES` row, one `TEMPLATES` row, a Marathi-numerals hook and slug-scoped type settings in `chitra.tsx`, and two frame tests. No new component, `LayoutKind`, motif or TSX file: the frame reuses the existing `balaji` motif (`॥ ॐ नमो वेंकटेशाय ॥`, `invLang: 'sa'`, Martel/Hind, `MOTIF_DEITY = balaji`). The stone pillars, the Shankha–Namam–Chakra triad, the ornate gold frame with kirti-mukha and lotus pedestal, and the Balaji face watermark are untouched; only the generator sparkle was rebuilt from the mirrored bottom-left corner. Strategy B puts the header under the Namam triad and lets the float clear the ornate frame; an absolute max-load biodata fits exactly 1123 px in all three locales.

## Files changed

| File | Change |
|---|---|
| `scripts/prepare-frames.ts` | New `'balaji-namam'` entry at the end: `image_75199cb.jpg`, sparkle `{x:780,y:1110,w:80,h:80}`, scale `1502/896`, white canvas, 1588 × 2246, sharpen. Existing entries untouched. |
| `src/templates/chitra-frames.ts` | New `'balaji-namam'` row at the end with measured geometry and sampled colours. Existing rows untouched. |
| `src/templates/catalog.ts` | New `'balaji-namam'` `TEMPLATES` row at the end of the Chitra block (collection `devotional`, layout `chitra`, motif `balaji`, deities `['balaji']`, price `PRICE.standard`, locales `en/hi/mr`, pages 1). Blurb names only what is visible. |
| `src/templates/chitra.tsx` | `balaji-namam` added to the Marathi-numerals condition; slug-scoped line-height 1.18 and name 26 px/1.1, in the existing `aditya`/`annapurna`/`kamadeva` pattern. No geometry hard-coded in JSX. |
| `tests/chitra-frames.test.ts` | Two new tests: the `balaji-namam` row/catalogue registration, and a 20 CSS px outer-margin scan of the print copy. Existing tests untouched. |
| `assets/frames/balaji-namam.jpg` | New print copy, 1588 × 2246, 417 KB (under the 3 MB flag), sRGB JPEG q90. |
| `public/frames/balaji-namam.jpg` | New preview, 600 × 849, 58 KB. |
| `reference/balaji-namam.jpg` | Copy of the source, kept outside `public/`; not committed. |

No other template's row, frame image or component was changed. The pre-existing `t2-green-lotus` breakage (see "Pre-existing issue") was left untouched.

## Source, scale, sparkle

- Source: **896 × 1200** (ratio 0.746667), **5.59 % off A4** (0.707107), **108.4 dpi** by width and **102.6 dpi** by height.
- Uniform scale **1502/896 = 1.67857 (94.6 % of the A4 contain size)**, Lanczos3 + light unsharp mask (sigma 0.5); the result is **upscaled, not sharper** — no generative upscaler was used. Art 1502 × 2012, centred at print (43, 117) on pure white.
- Outermost drawn pixel (threshold 240) at print x=42 / x=1546, y=115 / y=2129, i.e. **21.0 / 20.5 / 57.5 / 58.0 CSS px** from left / right / top / bottom; all four clear the 20 CSS px rule. (At threshold 245 the right bound moves to print x=1549, but the only extra pixels are two JPEG-ringing values rgb(244,250,250) at y=118–119, one row from the border corner — not drawn art.)
- Margin fill is **pure white** (`{255,255,255}`): the teal border runs to the source edge, so a paper-colour fill would show a cream band against the teal.
- Sparkle: source bbox x 780–859, y 1110–1189 (80 × 80), over the bottom-right pillar base. Repaired with a hard mirror of the bottom-left corner across the sheet centre line (mirror box x 36–115). Mean absolute difference between the repaired corner and the mirrored source: **5.32 / 255** (scaling/antialiasing and natural pillar asymmetry only). Verified at 4× in `reference/balaji-namam-sparkle-mirror-4x.png` and `reference/balaji-namam-sparkle-repaired-4x.png`; no four-point star trace remains.
- Fine stone carving on the pillars and the Namam-group details are soft at 200 % (the source is 108 dpi) but intact — no smearing or redrawn linework; the R8 stop was not triggered. Sacred iconography was not retouched.

## Measurement table (print copy 1588 × 2246 → CSS px /2)

| Item | Print px (x, y, w, h) | CSS px | Evidence |
|---|---|---|---|
| Photo opening (inside the innermost gold rim) | x 1155–1422, y 270–590 (267 × 320) | x 577.5, y 135, w 133.5, h 160 | Row scans at y=300/340/380/420/460/500/540/570: gold→opening cream at x≈1155 (left) and opening→gold at x≈1422 (right); column x=1250: gold→cream at y≈270 and cream→gold at y≈590. Slot uses x=577, y=135, w=134, h=160 (1–2 px over the measured cream to cover the antialiased rim). |
| Ornate frame + lotus pedestal reach | left x≈1097, top y=145, right x=1527, bottom y=728 | L 548.5, T 72.5, R 763.5, B 364 | Gold/dark mask on the frame area. Below reach 364−295 = **69** (largest); above 135−72.5 = 62.5; right 763.5−711 = 52.5; left 577−548.5 = 28.5. |
| Left pillar inner edge | x≈238–245 | 119–122.5 | Cream↔stone transition at y=800/1000/1200/1400/2000; minimum 119 CSS. |
| Right pillar inner edge | x≈1336–1347 | 668–673.5 | Cream↔stone transition at y=800/1200/1600; minimum 668 CSS. |
| Lowest Namam-triad pixel | y 447 | 223.5 | Non-cream mask over x 500–1100, y 200–450; the lowest painted pixel is the small gold base ornament at x≈625. |
| Bottom border inner edge | y≈2090 | 1045 | Column x=794: cream→teal at y≈2090. |
| Text box (Strategy B) | insets × 2: top 468, right 268, bottom 172, left 254 | top **234**, right **134**, bottom **86**, left **127** | Box 533 × 803 CSS px. Left/right clear the pillar edges by 8 px; bottom clears the border by 8 px. |
| Float reserved beside the head (`slotSpacer`) | x 984, y 468, w 336, h 292 | x 492, y 234, w 168, h 146 | slot.y + slot.h + moulding 69 + 16 = 380; float height 380−234 = 146; width 794−134−492 = 168. |

## Motif decision (R10)

Grepped the repo for `MOTIFS`, `DEV_THEMES`, `MOTIF_DEITY` and `Record<Motif>`: the existing `balaji` motif already supplies `॥ ॐ नमो वेंकटेशाय ॥` (`invLang: 'sa'`), Martel head/Hind body, `MOTIF_DEITY.balaji = 'balaji'`, and the deity parent chain (`balaji → vishnu`). It is used unchanged. No new motif, ornament, font or invocation was invented. `tests/deities.test.ts` confirms the catalogue row's primary deity equals `MOTIF_DEITY.balaji`.

## Text box strategy and fit

Strategy **B**. Strategy A (top = opening bottom 295 + moulding 69 + 16 = 380) overflowed the absolute maximum load by **250 px at size 14**, then by **156 px at the 13 px floor** with normal leading, and still by **27 px** with the tightest leading tried. B starts the box at **234**, ten px below the Namam triad's lowest painted pixel (223.5), so the header (invocation, kicker, name) centres under the triad; the float reserves the ornate frame beside the head, and the clear:both body starts at 380. The float is 168 × 146 px, and `slot.x − clearance − text.left = 577 − 85 − 127 = 365 px` leaves well over the 300 px floor beside the photo.

`size: 13` — the repo spec's floor, used with fit evidence (the same precedent as `aditya`, `annapurna`, `shankha-mandala` and `kamadeva`). The slug-scoped `lineHeight: 1.18` and name 26 px/1.1 are the only typographic changes; no other template's leading or name size moved.

Max-load evidence (every optional field, four siblings, three education rows, a 150-character expectations paragraph, a 60+ character name):

| Locale | No photo | Photo |
|---|---|---|
| en | 1123 px, body bottom 1003.5 | 1123 px, body bottom 1003.5 |
| hi | 1123 px, body bottom 993.7 | 1123 px, body bottom 993.7 |
| mr | 1123 px, body bottom 1002.5 | 1123 px, body bottom 1002.5 |

Text box bottom is 1037, so the worst body bottom (1003.5) keeps 33.5 px of air. The sample load also measures 1123 in all six combinations.

## Colours and contrast

| Token | Value | Ratio vs paper `#FDF8E5` | Ratio vs darkest field | Note |
|---|---|---|---|---|
| `paper` | `#FDF8E5` | — | — | Dominant cream field, sampled across the text zone. |
| `accent` | `#6B4A22` | **7.51 : 1** | **5.12 : 1** (`#D4CFBC`, darkest Balaji-watermark pixel under the text) | Darkened from the sampled bright frame gold `#B3873E` (3.06 : 1) within the same gold family. |
| `rule` | `#B3873E` | 3.06 : 1 | — | 1 px heading rule; sampled frame/Namam gold. Not text, so the 4.5 : 1 text rule does not apply. |
| `ink` | `#2B2116` | **14.82 : 1** | **10.10 : 1** (`#D4CFBC`) | Repo warm near-black; the art's darkest line is the faint `#D4CFBC`, so values stay legible over it. |

No hue was introduced that is not in the art. The darkest watermark pixel under the whole body text is `#D4CFBC`, so every body line has at least 10.10 : 1 for ink and 5.12 : 1 for accent. The page reads in greyscale (2.5 % dark pixels, 4.2 % mid-tones, 93.3 % light paper in the body area).

## Phase 5 matrix

| Check | en | hi | mr | Evidence |
|---|---|---|---|---|
| Sample, no photo, scrollHeight 1123 | pass | pass | pass | Playwright measure |
| Sample, photo, scrollHeight 1123 | pass | pass | pass | Playwright measure |
| Max load, no photo, scrollHeight 1123 | pass | pass | pass | body bottoms 1003.5 / 993.7 / 1002.5 |
| Max load, photo, scrollHeight 1123 | pass | pass | pass | same |
| 60+ character name | pass | pass | pass | included in max load; also tested separately (scrollHeight 1123, body bottom 617.9 / 617.0 / 617.0) |
| 150-character expectations | pass | pass | pass | included in max load |
| Invocation in Devanagari | pass | pass | pass | `॥ ॐ नमो वेंकटेशाय ॥` |
| Marathi Devanagari digits | — | — | pass | `१४`, `१९९७`, `६:४०`, `५`, `४`, `२०२०`; phone digits stay Latin |
| Header clears the Namam triad | pass | pass | pass | top 234 vs triad bottom 223.5 = 10.5 px |
| Header clears the ornate frame | pass | pass | pass | glyphs end x=475 vs frame edge x=549 = 74 px; float starts 492 |
| Text clears the pillars | pass | pass | pass | box 127/660 vs pillar edges 119/668 = 8 px each |
| Text clears the bottom border | pass | pass | pass | box bottom 1037 vs border 1045 = 8 px |
| No photo: intentional ornate niche | pass | pass | pass | cream opening stays exactly as drawn |
| Photo portrait / square / landscape | pass | pass | pass | 0 cream points on the 96 % oval ring in all three |
| Photo does not bleed over the gold | pass | pass | pass | slot clipped to the oval, inside the innermost rim |
| Ink vs darkest watermark | pass | pass | pass | 10.10 : 1 |
| Accent vs darkest watermark | pass | pass | pass | 5.12 : 1 |
| Reads in greyscale | pass | pass | pass | dark text on light paper; watermark faint |
| Sparkle gone | pass | pass | pass | mirror diff 5.32/255; 4× crops clean |
| Margin ≥ 20 CSS px | pass | pass | pass | 21.0 / 20.5 / 57.5 / 58.0 |
| Gallery card at 144 px | pass | — | — | live card uses the 600 px preview; thumbnail in `reference/balaji-namam-card-144.png` |
| PDF uses data URI | pass | pass | pass | `data:image/jpeg;base64,…` |
| PDF is one page | pass | pass | pass | 1 `/Type /Page` per locale |

Commands run from `package.json`:

- `npm test` — **72 pass, 0 fail** (includes the 19 frames tests and both new `balaji-namam` tests).
- `npm run typecheck` — clean.
- `npm run lint` — clean, no warnings.
- `npm run fit` — **blocked by a pre-existing failure on `t2-green-lotus`** (see below); `balaji-namam` verified separately at 1123 px in all six sample/max × photo/no-photo × locale combinations.
- `npm run proofs` — same pre-existing `t2-green-lotus` block; a focused `balaji-namam` proof generated one-page PDFs for en/hi/mr, each with the data-URI frame and one raster object (within the 2 × `<img>` rule).

## Pre-existing issue (not caused by this task)

`src/templates/t2-green-lotus.tsx` renders `<img src="/Design Template/image_404a553f.jpg">`, but `public/Design Template/` does not exist and `next.config.ts` has no rewrite for it. The image's `naturalWidth` is 0, so `PrintReady` never sets `data-print-ready="true"` and `npm run fit` / `npm run proofs` time out at `t2-green-lotus`. The file was committed that way in `835c41e` (Phase 2 of the T1–T4 rebuild) and is untouched here, per rule 9. Fixing it is a separate change (serve the file from `public/` or move the art to `assets/`).

## Deliberate deviations from the reference

1. **Opening measured wider than the brief's eye-read.** The brief guessed source x 620–800 / y 80–280; the actual inner gold rim measures source x≈663–822 / y≈91–282 (CSS 577.5–711 / 135–295, from print x 1155–1422 / y 270–590 at scale 1502/896 with offset 43,117). The file wins, per the brief.
2. **Strategy B, not A.** A could not fit the absolute maximum load even at the 13 px floor with tight leading (27 px over). B gives the header the space beside the ornate frame.
3. **Size 13, not 14.** The repo spec permits 13 only where `npm run fit` shows it is needed; the max load overflows by 250 px at 14, so the floor is used with evidence.
4. **Accent darkened from `#B3873E` (3.06 : 1) to `#6B4A22` (7.51 : 1).** Same gold family; needed for labels over the watermark (5.12 : 1).
5. **White margin, not paper-colour.** The teal border runs to the source edge (R2).
6. **Sparkle repair is a hard mirror, not feathered.** The bottom-left pillar base is a close mirror of the bottom-right; the 80 × 80 paste seam is invisible at 4× (mean diff 5.32/255).

## Sibling differentiation

- **`balaji`** (layout `devotional`): light field, simple shankh/chakra side borders, no photo frame, no pillars, 1 page; blurb "Shankh and chakra down both borders, with the namam faintly behind the details."
- **`sudarshana`** (layout `chitra`): dark charcoal field (`#2e3233`), gold U-mark/conch/chakra border, ornate arched temple portrait frame, large Sudarshana Chakra watermark; no pillars. The blurb names the dark field and the chakra.
- **`balaji-namam`** (layout `chitra`): cream field inside a teal border, tall Dravidian stone pillars with gold motifs, the Shankha–Namam–Chakra triad at the head, an ornate gold circular frame with kirti-mukha on a full lotus pedestal, and a faint Balaji face with crown. The blurb names the pillars, the triad, the lotus-pedestal frame and the face watermark. Materially different artwork from both siblings.

## Questions for the owner

1. Confirm the title **"Balaji Namam"** (and the slug `balaji-namam`).
2. Is a **higher-resolution source** available? At 896 px the art is ~108 dpi on A4; the print copy is upscaled with Lanczos, which smooths but adds no detail. A rerun of `npm run frames -- balaji-namam` with a larger original would sharpen the pillar carving and the Namam group without changing any row.
3. A **real test print** on a home inkjet, to confirm the teal border, the gold frame and the faint Balaji watermark on paper. Screen colour is not ink.
4. Confirm the invocation **`॥ ॐ नमो वेंकटेशाय ॥`** (inherited from the existing `balaji` motif) suits this design.

## Evidence paths

- `reference/balaji-namam.jpg` — source copy (not committed).
- `reference/balaji-namam-overlay.png` — rendered sheet at 50 % over the prepared art.
- `reference/balaji-namam-sidebyside.png` — prepared art (left) vs rendered sheet (right).
- `reference/balaji-namam-empty.png` — sample sheet, no photo.
- `reference/balaji-namam-photo.png` — sample sheet with the landscape test photo.
- `reference/balaji-namam-photo-portrait.png`, `-square.png`, `-landscape.png` — three photo aspect ratios.
- `reference/balaji-namam-hi.png` — Hindi sample.
- `reference/balaji-namam-grey.png` — greyscale read.
- `reference/balaji-namam-card-144.png` / `-200.png` — gallery-card-scale thumbnails.
- `reference/balaji-namam-sparkle-mirror-4x.png`, `-sparkle-repaired-4x.png` — 4× sparkle evidence.
- `reference/balaji-namam-en.pdf`, `-hi.pdf`, `-mr.pdf` — one-page proofs with the data-URI frame.
- `reference/balaji-namam-max.ts`, `-check.ts`, `-measure.ts`, `-shot.ts`, `-proof.ts`, `-photos.ts`, `-mr-digits.ts`, `-textbounds.ts`, `-imgbox.ts`, `-gallery.ts` — diagnostic scripts kept for reproducibility.
- `docs/balaji-namam-report.md` — this report.
