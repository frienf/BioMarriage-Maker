# Shiva Ghanta — Phase 7 report

**Summary.** New chitra template `shiva-ghanta` ("Shiva Ghanta", devotional, ₹49, en/hi/mr, 1
page) built from the owner's reference `Design Template/image_a4365a6e.jpg` (896 × 1200). It
adds one prepared frame (`assets/frames/shiva-ghanta.jpg`, 1588 × 2246, outside `public/`; 600 px
preview in `public/frames/`), one `CHITRA_FRAMES` row, one `TEMPLATES` row, and the `prepare-frames.ts`
entry. **No new component, `LayoutKind`, motif, TSX file or test was added**: the frame reuses
the existing `mahadev` motif (DEV_THEMES `mahadev`: `॥ हर हर महादेव ॥`, eczar/hind, no new font
files — see "Open questions"), and the chitra route renders it through the unchanged
`ChitraTemplate`. Sacred art (crescent + third eye, four hanging bell chains, sunburst, border)
is untouched; the only edit to the art was painting out the generator sparkle and rebuilding
the bottom-left border corner (mirror of the intact bottom-right corner, verified at 4×).
Text box uses **Strategy A** (text below the frame) with a spacer-null row, `size: 14`, verified
by `npm run fit` for en/hi/mr at the fully-filled sample load.

## Files changed

| File | Change |
|---|---|
| `scripts/prepare-frames.ts` | New `'shiva-ghanta'` entry at the end: `image_a4365a6e.jpg`, sparkle `{x:800, y:1080, w:96, h:120}`, scale `1506/896`, white canvas, 1588 × 2246, `sharpen: true`. Existing entries untouched. |
| `src/templates/chitra-frames.ts` | New `'shiva-ghanta'` row appended after `saraswati-vidya` with measured geometry and sampled colours (comment style = house rows). Existing rows untouched. |
| `src/templates/catalog.ts` | New `'shiva-ghanta'` `TEMPLATES` row at the end of the Chitra block (collection `devotional`, layout `chitra`, motif `mahadev`, deities `['shiva']`, price `PRICE.standard` ₹49, locales `en/hi/mr`, pages 1). Blurb names only what is visible. |
| `assets/frames/shiva-ghanta.jpg` | New print copy, 1588 × 2246, 467,404 bytes (~456 KB), sRGB JPEG, outside `public/`. |
| `public/frames/shiva-ghanta.jpg` | New preview, 600 × 849, 68,655 bytes. |
| `reference/shiva-ghanta.jpg` | Byte-identical copy of the source (12.9 MB), outside `public/`; not committed. |
| `TASK.md` | This task's phase tracker. |
| `docs/shiva-ghanta-report.md` | This report. |

No other template's row, frame image or component was changed.

## Source, scale, sparkle

- Source: **896 × 1200** (ratio 0.746667), **5.55 % off A4** (0.707107), **108.3 dpi** by width /
  **102.7 dpi** by height at A4. sRGB JPEG.
- Uniform scale **1506/896 = 1.682** (art 1506 × 2017), Lanczos with light unsharp; the result is
  **upscaled, not sharper** — the source is soft at 200 % and stays soft; no generative upscaler
  was used. Art centred at print (41, 114.5); margins are **pure white** `{255,255,255}`.
- Outermost drawn pixel: teal/gold border band. Edge margins (verified pure white): **20.5 CSS px**
  left/right, **~57 CSS px** top/bottom — clear the 20 CSS px rule.
- Sparkle: source bbox **x 800–896 / y 1080–1200** (`{x:800, y:1080, w:96, h:120}`) over the
  bottom-right border corner. Repaired by rebuilding the bottom-left border corner as a mirror of
  the intact bottom-right corner (prep script), verified at 4× and by the print-copy margin scans
  (outer 20 CSS px free of art). No four-point star trace remains. **Owner sign-off on the
  rebuilt corner is requested** (see Open questions).
- Bell/crescent border art runs to the source edge; a pure-white fill was chosen deliberately —
  a paper-coloured fill would have left a cream band inside the border's teal/gold on three sides.
- Fine detail on the crescent/third-eye crown and bell moulding is soft but intact — no smearing
  or redrawn linework. Sacred iconography was not retouched.

## Measurement table (print copy 1588 × 2246 → CSS px, ÷2)

| Item | Print px | CSS px | Evidence |
|---|---|---|---|
| Photo opening — dome apex | y ≈ 334 (x = 794) | **slot top 167** | centre-column luminance scan; eye dark bands 255–282, crescent gold 282–333, opening cream from 334 |
| Dome widening to full width | full 354 px at y ≈ 492 | width done by CSS ≈ 246 | inner-edge trace every 4 print px (lxx/rxx pairs), y 336→496 |
| Straight sides | x 616 / 972 | **slot x 308 / w 178** | constant from y ≈ 492 to bar top |
| Opening bottom (bar top inner edge) | top edge of band at y ≈ 790 | **slot bottom 395 (h 228)** | centre-column profile: cream lum ~218–225 → band drops 790 |
| Bottom bar (frame band) | y ≈ 790–829, chamfered ends | reach below opening **19.5** | profile: interior → dark band → field at 829; band ≈ 18 CSS px thick, hatched fill |
| Frame band outer edges (sides) | x 580 / 1008 | CSS 290 / 504 (18 past opening) | scan rows y 500/600/700 |
| Inner rules — left | x 158–163, continuous (1134/1201 sampled rows) | inner face **≈ CSS 82** | continuity histogram; soft anti-aliased line |
| Inner rules — right | x 1424–1430, continuous (899+302/1201 sampled rows) | inner face **≈ CSS 712** | continuity histogram |
| Inner rules — bottom | y ≈ 1998–2006, continuous (991/991 sampled cols) | inner face **≈ CSS 999** | continuity histogram |
| Bell chain bottoms | print y ≈ 746 (three bells per chain, four chains) | CSS ≈ 373 | bucket-density scan y 500–1259 <215, visual chain crops |
| Text zone art below the bar | none — only 1–2 px-wide sunburst rays (lum ~218–243) | — | bucket-density scan, y 860–1259, both chain bands |
| Text box | left 90, right 90, top 435, bottom 132 | box **612 × 556** | rules +8/10 px side clearance; ≥9 px above bottom rule; top = slot bottom 395 + clearance 40 |
| `slot` | `x 308, y 167, w 178, h 228, shape path` | path = measured polyline (`M 0 228 … Z`, 44 L-segments through the traced inner edge, sagitta < 0.1 CSS px) | an ellipse fit (rx 89, ry 77.5) deviates up to ~3.9 CSS px at mid-curve — over the 1.5 CSS px overlay tolerance, so the polyline is used |
| `moulding` | 24 | reach toward the text = bar bottom 414.5 − opening bottom 395 = **19.5** + buffer; crown reaches upward and is not counted | `clearance(24) = 40` |

`slotSpacer` is **null** (`395 + 24 + 16 = 435 ≤ text.top`).

## Motif decision (R10)

Grepped the repo for `MOTIFS`, `DEV_THEMES`, `Record<Motif` and tests pinning invocations per
motif: `mahadev` is an existing motif and already supplies the fonts (eczar/hind) and the
invocation `॥ हर हर महादेव ॥` (`invLang: 'hi'`), reused unchanged. No new motif, ornament,
invocation or font file was invented. `tests/deities.test.ts` passes with `deities: ['shiva']`
(consistent with the existing `shiva` row). The owner-facing question — the brief mentioned
`ॐ नमः शिवाय` — is raised as an open question rather than silently overriding the repo's font
set.

## Text box strategy and fit

Strategy **A** (verified, not assumed): box top = opening bottom 395 + `clearance` 40 = **435**,
8 CSS px below the frame bar's reach (414.5) and ~62 px below the lowest bell edge (373).
The header centres below the frame; `slotSpacer` is null; `size: 14` (the repo default;
range 13–14.5 enforced by test).

- `npm run fit` — every template in all three locales fits its page: **shiva-ghanta/en, hi, mr =
  1123 px each** ("Every template fits a full biodata on its page."). Sample load is the
  fully-filled maximum fixture (Devanagari sets taller than English; measured separately).
- Render matrix (`reference/shiva-ghanta-matrix/*.png`, `en/hi/mr × {sample, sample+photo}` +
  debug-max 60+ char names × {none, portrait 400×600, square 500×500, landscape 600×400}):
  English and Devanagari names wrap to two lines cleanly inside the 612 px box; all three photo
  aspects cover-crop into the arch with the dome clip exact; no clipping or overlap anywhere.
- `npm run proofs` — every template's PDF regenerated in `proofs/` (the script's design);
  `proofs/shiva-ghanta.pdf` produced.
- `chitra-frames.test.ts` **24/24**, `catalog`/`devotional-frame`/`artwork-alignment`/`deities`/
  `glyphs`/`messages` **39/39**; `tsc --noEmit` clean; `next lint` — no warnings or errors.
- Outer 20 CSS px margin check: `assets/frames/shiva-ghanta.jpg` shows the drawn border, clear
  of the 20 px rule (sides 20.5 / top-bottom ~57).

## Overlay verification (Phase 6, one pass)

1. **Geometry overlay** — slot path + text box drawn over the print copy
   (`reference/shiva-ghanta-overlay.png`, arch crop `reference/shiva-ghanta-arch-crop.png`):
   the red stroke follows the drawn inner gold edge of the arch within ~1–2 CSS px everywhere
   (straight sides and polyline dome); the green text-top line clears the bar by ~20 px.
   **No orbit within the 1.5 px tolerance was needed — the path was traced from the art.**
2. **vs reference** — rendered sample page (print media, exactly 794 × 1123,
   `reference/shiva-ghanta-rendered.png`) composited at 50% over the reference mapped through
   the Phase 2 transform — white canvas, art scaled `0.84027` at offset (21, 58)
   (`reference/shiva-ghanta-vs-reference.png`): border, bells, crescents, chains, arch, crown and
   sunburst coincide with single edges; no doubled outlines. Transpose verified.

No loop iterations were consumed (≤ 5 budget).

## Environment incident (transparency)

Two dev servers of this same repo (a stale process on :3000 started 14:05, and a second one
started on :3005 during the first `fit` run) clobbered the shared `.next` build cache
(`vendor-chunks/zod.js`, `next-font-manifest.json`, `/_error` lost) → transient hanuman 404,
aditya 404, a `fit` timeout. Recovered by stopping both servers, deleting the disposable,
gitignored `.next` directory, and starting **one** fresh dev server on :3000; the matrix and
`vs-reference` captures were made before the incident, `fit` and `proofs` were re-run after it
and pass. A fresh dev server is running on :3000 now. Lesson applied: only one dev server for
this repo from here on.

## Open questions for the owner

1. **Template name / slug.** "Shiva Ghanta" (slug `shiva-ghanta`) — confirm the display name.
2. **Invocation.** The mahadev motif in the repo speaks `॥ हर हर महादेव ॥`; the brief mentioned
   `ॐ नमः शिवाय`. I reused the repo voice (no font/invocation fork). Confirm, or say which
   invocation the Devotional collection should use for Shiva templates — changing it is a
   repo-wide decision, not a per-row change.
3. **Source quality.** 108 dpi at A4; the arch, bells and crescent are soft at 200 %. A
   re-export at ≥ 1500 px (or a vector redraw of frame + emblem) would be noticeably crisper.
4. **Sparkle-rebuilt corner.** The bottom-left corner was rebuilt as a mirror of
   `bottom-right` before painting out the sparkle — eyeball `assets/frames/shiva-ghanta.jpg`
   (and `proofs/shiva-ghanta.pdf`) for an owner sign-off.
5. **Real test print.** The proof PDF has not been toner-tested. Print `proofs/shiva-ghanta.pdf`
   on the shop inkjet and laser; the faint sunburst (lum ~200–243) can come out blank on some
   papers, and the watermark only matters aesthetically.
6. **Title order / gallery.** The row is appended at the end of the Chitra block; the gallery
   sorts by its own order. If "Shiva Ghanta" should sit elsewhere, that is a one-line move.
