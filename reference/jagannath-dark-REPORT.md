# Jagannath Dark — final report (jagannath-dark)

**Slug:** `jagannath-dark` · **Title:** Jagannath Dark · **Route:** Chitra
(`layout: 'chitra'`) · **Collection:** devotional · **Price:** ₹49 (4900 paise) ·
**Locales:** en, hi, mr · **Pages:** 1 · **Motif:** `jagannath` (existing, reused)

**Upscaled, not sharper.** The source is 864 × 1232 px (104.5 dpi at A4); the print
copy is a Lanczos upscale at 1.7454×, so it is smoothed but no detail was redrawn.
Linework (border hairlines, Jagannath medallion) was checked at 200 % and is crisp.

## Where the brief and the file/repo disagreed
- **R4 coordinates were wrong.** The brief's "outer x 600–820 / opening x 615–805"
  does not match the file: the chamfered frame's left edge is at **x ≈ 500–505**
  (source), the opening ≈ x 520–725. All numbers were measured from the file.
- **R2 "scale near 0.96–0.98"** is the CSS fraction of the A4-contain size. The
  script's `scale` is print px per source px: **1.7454** (= (1588−80)/864). The
  sides bind (20.0 CSS px); top/bottom margin lands at 24.0 CSS px.
- **R8 "upscale ≈ 1.84×"** is superseded by the margin rule: actual upscale **1.7454×**.
- **Spec vs brief on box inset:** the spec (and all rows) put the box 14 px inside
  the border's inner edge; the brief's 8 px stands as the *ornament* clearance.
  This row uses 103/103/147/296 — clearing the corner-staircase verticals (CSS x
  ~94) by 8.8 px and the full-height lines (CSS x ~75) by ~28 px.
- **Spec print size text (1240 × 1754) vs repo tests (1588 × 2246):** the repo wins;
  the print copy is 1588 × 2246.
- **R13 strategy A is infeasible:** the max load overflowed it by 64/51/51 px, so
  the frame uses **strategy B with size 13** (see below).

## Artwork preparation (`scripts/prepare-frames.ts`, extended — not forked)
- Source `Design Template/image_9c7d10bf.jpg` (864 × 1232, ratio 0.7013, 0.82 % off
  A4 — reached by margin only, never stretched). No backdrop, no edge artefacts,
  nothing trimmed.
- The only non-art element is the generator sparkle (white 4-pointed logo,
  abs ~x 761–842, y 1137–1213, over the bottom-right corner star). It was removed by
  pasting the flopped bottom-left corner through an **ellipse mask**
  (`reference/jagannath-dark-sparkle-mask.png`) covering the sparkle and its halo,
  so only the sparkle silhouette is replaced — every other pixel is the source's.
  The corners are mirror-symmetric (dx = 0, mean abs diff 3.1 levels). A first mask
  left a 1–2 px halo remnant (found at 400 % in the print copy) and was widened once;
  the final corner is clean at 400 % with the star and border continuous.
- Uniform scale **1.7454**, centred on pure white **1588 × 2246** sRGB, JPEG q90,
  light unsharp (sigma 0.5). Measured margins: **20.0 CSS px L/R, 24.0 T/B**, zero
  non-white pixels in the outer 40 px band. Print copy **240 KB** (flag: no).
  Preview 600 × 849, q80, 45 KB.
- `assets/frames/jagannath-dark.jpg` (never under `public/`); `public/frames/jagannath-dark.jpg`.

## Geometry (measured on the print copy at 4×; 2 print px = 1 CSS px)
- **Slot** (inside of the innermost gold line, covering the panel's soft gradient):
  `{ x: 523.5, y: 143, w: 141, h: 197, shape: 'path' }`,
  `M 20.5 0 L 121.5 0 L 141 20 L 141 176 L 120.5 197 L 21 197 L 0 176 L 0 20 Z`.
  Panel bright x 1050–1326, y 289–678 (print); chamfers are 45°, legs ~19–20 CSS px.
  **Moulding 13** (top bead bar 13, left/right lines 12.5, bottom 12).
- **Text box:** top 296, right 103, bottom 147, left 103 (588 × 680).
- **Strategy B:** top 296 is 10 px below the medallion's lowest painted pixel
  (CSS y 286), so invocation + kicker + name sit beside the float, centred under
  the face; `slotSpacer` = 196.5 × 73 (391.5 px beside the photo, above the 300
  floor); body clears below the frame. **Size 13** (A overflowed by 64/51/51 px
  at 14; B@14 fit the max load but the 68-char name overflowed by 56/42/42 px;
  **lineHeight 1.18**, slug-scoped in `chitra.tsx` — the annapurna/kamadeva/
  balaji-namam pattern — closes the last 4 px). At the final settings the absolute
  maximum load **and** a 68-char name measure exactly **1123 px in en, hi, mr**.

## Colours (sampled from the art)
paper `#292E2F`, accent `#E4CF98` (**8.96:1** vs paper), rule `#C2A25A` (5.64:1),
ink `#F5F1E8` (**12.21:1**). Test floor 4.5:1 ✓; brief ≥7:1 for ink ✓.
Per-glyph measurement (two-render pixel diff, all 3 locales, max load): worst
accent glyph **6.78/6.99/6.88** (over the faintest ratha-chakra lines ~#3E4041);
worst ink glyph ≥ 8.87. No hue introduced that isn't in the art.

## Motif
`jagannath` already existed in `Motifs`/`DEV_THEMES` (invocation ॥ जय जगन्नाथ ॥,
invLang `sa`, layout `classic`, Martel/Hind, tileOpacity 0.11, no figure, no
twoPage) — reused unchanged; its colour fields are shared with the two light
Jagannath frames and were not touched. No test or type requires a per-motif
ornament (verified by grep + suite).

## Duplicate check (R11)
`jagannath` (red/gold floral scroll + colourful idol) and `jagannath-mandir`
(sandstone temple + elephant frieze) are entirely different artworks; this dark
geometric Art-Deco version is a third, distinct design. Title/blurb distinguish all three.

## Verification (all green for this template)
- `npm test` — 74/74 (incl. new registration, margin-band, sparkle-gone tests).
- `npm run typecheck` — exit 0. `npm run lint` — no warnings.
- Sample fit (`/print/sample/jagannath-dark`, official measure): **1123 px en/hi/mr**.
  Absolute max + 68-char name: **1123 px en/hi/mr** (strategy B, size 13, lh 1.18).
- `npm run frames:check -- jagannath-dark` — (a)(b)(c) pass; compare at `proofs/compare/jagannath-dark.png`.
- Targeted proof: `proofs/jagannath-dark.pdf` (263 KB), 1 raster = 1 `<img>` —
  no rasterised ornaments.
- Photo: red test photo fills the octagon; 6× edge checks show no light hairline.
  Empty state keeps the light panel as drawn.
- Side-by-side (hi sample vs source): `reference/jagannath-dark-side-by-side.jpg`.
- Preview served at `/frames/jagannath-dark.jpg` (600 px); `/assets/frames/...` 404s;
  sample HTML contains no `assets/frames` URL.
- Thumbnail written to `public/brand/thumbs/jagannath-dark.png`.

## Known pre-existing blockers (not caused by this change)
- `npm run fit`, `npm run proofs` and `npm run thumbs` halt on **`t2-green-lotus`**:
  t2 (and t3/t4) reference `/Design Template/image_*.jpg`, which 404s because
  Next.js only serves `public/`. This precedes and is independent of this work;
  the targeted equivalents above pass for jagannath-dark, including the full
  `frames:check` harness.
