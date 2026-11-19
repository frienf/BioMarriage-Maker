# Raghuveer — completion report

**Summary.** Raghuveer is a new devotional chitra template (`raghuveer`): the owner's 864 × 1232 page design as the A4 image, with only the photo and the text laid over it. The supplied art has no generator sparkle, so nothing was repaired; the page was cropped to its own paper, scaled uniformly onto a white 1588 × 2246 canvas, and the maximum-load biodata measures exactly 1123 px in en, hi and mr. All repo checks pass. No other template's row, frame image or component was changed, and the `ram` theme itself is untouched.

## Files changed (this session)
- `scripts/prepare-frames.ts` — `raghuveer` prep entry (`crop {43,57,788,1137}`, `sparkle: false`, uniform `scale: 1.955`, white 1588 × 2246, sharpen). Reused the existing pipeline; nothing forked.
- `src/templates/chitra-frames.ts` — `CHITRA_FRAMES.raghuveer` row appended at the end of the map, with the measurement comment block, plus `headerMaxWidth: 433`.
- `src/templates/chitra.tsx` — `raghuveer` added to the existing slug-scoped dense kit (Devanagari-numerals list for hi/mr, lineHeight 1.1, name 24 px/1.1, h2 14 px, section margin 2, columnGap 16, header margin 4, kicker/subtitle margin 0) and the no-plate header branch honours `headerMaxWidth`. No new component or layout kind.
- `src/templates/catalog.ts` — `TEMPLATES` row appended at the end of the chitra block (collection `devotional`, layout `chitra`, motif `ram`, `deities: ['ram']`, `docLocales: ALL`, pages 1, `PRICE.standard`) + `hi` and `mr` entries in `TEMPLATE_TRANSLATIONS`.
- New binaries: `assets/frames/raghuveer.jpg` (print copy, outside `public/`) and `public/frames/raghuveer.jpg` (600 px preview).
- Untracked scratch: `reference/raghuveer.jpg` (copy of the reference), `reference/raghuveer-verify.ts`, `scratch/raghuveer/`.

No test file was added: `tests/chitra-frames.test.ts` iterates `CHITRA_FRAMES`, so the new row is covered by the generic print/preview/motif/contrast invariants automatically.

## Source, scale, sparkle, final dimensions
- Source `reference/raghuveer.jpg`: 864 × 1232, ratio 0.7013 (**−0.82 %** off A4 0.7071), 95.3 dpi at A4 width. The drawn page inside the backdrop is 792 × 1141 (ratio 0.6941, **−1.84 %** off A4), so the copy is A4 by white margin only, never by stretch.
- Crop `{x: 43, y: 57, w: 788, h: 1137}` — the page rectangle (41,55 → 833,1196) inset by 2 px on each side to drop the grey backdrop and its shadow. This differs from `dhanu`'s `{44,61,779,1121}`; each image is cropped to its own measured paper.
- Upscale **1.955×** (uniform, `lanczos3` + light unsharp). Art lands 1540 × 2223 on a pure white 1588 × 2246 canvas. White margins **23–24 print px (11.5–12 CSS px) left/right, 11 print px (5.5 CSS px) top/bottom**. No stretch.
- The source is ~95 dpi: the print copy is upscaled, not sharper. Fine gold linework and the jewelled rim are soft at 200 % but intact; no generative upscaler was used.
- **Sparkle: none.** The art has no translucent generator logo in any corner; `sparkle: false` leaves every corner exactly as drawn. Verified at 400 % (`scratch/raghuveer/print_br_4x.png`, `br_outside_400.png`).
- Print copy 1588 × 2246, 432 KB (JPEG q90). Preview 600 × 849, 60 KB.
- Nothing critical sits within 20 CSS px of the paper edge: the drawn crimson border is 38.5 CSS px from the left/right edges, 24.5 from the top and 35 from the bottom. The white band is the required print margin; no ornament enters it.

## Measurements (print copy at 4×, 2 print px = 1 CSS px)
| item | print px | CSS px | evidence |
|---|---|---|---|
| oval opening (inside innermost rim) | x 1134–1376, y 272–607 | x 567, y 136, w 121.5, h 167.5 | white opening at the rim's inner face |
| oval frame outer reach | — | 46.5 below, 19–21 left/right, 26 above | gold moulding + jewels |
| border inner gold hairline | — | L ≈ 60, R ≈ 727.5, T —, B ≈ 1061 | inner face of the drawn line |
| left side finial | — | right edge ≈ 64 | gold cartouche |
| emblem lowest ink (arrow stand base) | — | y 286.5 | lowest painted pixel at the head |
| bottom-corner sunburst rays inside box footprint | — | highest ≈ 947 | ray tips, left and right |
| text box | — | x 72–719, y 296–937 | 647 × 641 CSS px |
| body start (below the float) | — | y 365.5 | slot bottom 303.5 + clearance 62 |

**Moulding = 46 CSS px**: the jewelled oval reaches 46.5 px below the opening (19–21 sideways, 26 above), so `clearance = 46 + 16 = 62`. The oval sits at sheet x 567–688.5, inside the text box's right edge (719), which is why Strategy B is needed.

**Strategy B**: `text.top = 296` sits 9.5 px below the emblem's lowest ink (286.5), so the header centres under the motif instead of below the oval. The oval then reaches into the box, so `slotSpacer` returns a float **214 × 69.5 px** at sheet x 505–719; the `clear: both` body starts at y 365.5. `headerMaxWidth: 433` is `567 − 62 − 72` — the field left of the float — and is required because a wrapped long name centred over the full 647 px would run under the oval (x ≥ 548).

**Fit result**: `npm run fit` → `raghuveer/en|hi|mr 1123px`, every template passing. Absolute maximum load (every optional field, four siblings, three education rows, ~150-char expectations) measures exactly 1123 px in en/hi/mr, and again with the fixture's 60-char name (`reference/max-data.ts`, `reference/raghuveer-verify.ts`). Body size **14**, inside the repo's 13–14.5 range, with the dense settings slug-scoped.

## Text-area and colour data
- text: `{ top: 296, right: 75, bottom: 186, left: 72 }` CSS px. The box is 647 × 641 px (over the 400 px floor both ways). Minimum ornament clearance is **8 px**: right hairline 8, left finial 8, left/right hairlines 12/8, bottom sunburst rays ~10, border inner line 124.
- paper `#F6EFDD` (field median 246,239,221); accent `#672510` (border crimson, **9.90 : 1** vs paper); rule `#BA945E` (gold shading, **decorative only** — it draws the 1 px h2 underline, not text); ink `#2B2116` (**13.75 : 1**).
- Blurb (en): "Warm cream field inside a double crimson border with gold corner sunbursts, a jewelled sun-and-bow emblem at the head, an oval jewelled frame for the portrait, and a faint yantra behind the details." Title English: `Raghuveer (owner to confirm)`; hi/mr: `रघुवीर`.
- Invocation comes from the unchanged `ram` theme: `॥ जय श्री राम ॥`.

## Verification matrix
| check | en | hi | mr |
|---|---|---|---|
| max load scrollHeight == 1123 | PASS 1123 | PASS 1123 | PASS 1123 |
| max load text inside the measured box | PASS 72–719 / 296–925.9 | PASS 72–719 / 296–910.5 | PASS 72–719 / 296–910.5 |
| body starts below the oval moulding (365.5) | PASS 395.7 | PASS 395.7 | PASS 395.7 |
| header clears the photo float (505) | PASS right 477.8 | PASS right 486.6 | PASS right 486.6 |
| long name scrollHeight == 1123 | PASS | PASS | PASS |
| long name stays left of the oval | PASS right 503.3 | PASS right 486.6 | PASS right 486.6 |
| invocation is Ram | PASS | PASS | PASS |
| Devanagari digits | — | PASS | PASS |
| photo portrait / square / landscape fills the oval | PASS ×3 (567,136 → 688.5,303.5) | | |
| no-photo (empty oval), max load | — | PASS 1123, header top 296 | — |
| sample page responds / clean opening | PASS 200 | PASS | — |
| `npm test` | 142 pass, 0 fail | | |
| `npm run fit` | every template fits; raghuveer 1123 in en/hi/mr | | |
| `npm run proofs` | 81 of 81 PDFs, exit 0, no raster-over-text warnings | | |
| `npm run lint` / `npm run typecheck` | clean / clean | | |
| PDF facts | `proofs/raghuveer.pdf` — 1 page, A4 MediaBox 594.96 × 841.92 pt, 1 embedded image XObject, 467,316 bytes | | |

The 34-check matrix is `scratch/raghuveer/shots/matrix.txt` (34/34 PASS), driven by `reference/raghuveer-verify.ts`. The entire text box is live DOM; the frame is a plain eager `<img>` (no lazy loading), and no SVG `<pattern>` is involved.

## Deviations from the reference brief
1. **Watermark-centre lettering is kept as drawn.** The yantra watermark carries faint Devanagari glyphs at its centre. Painting them out smeared the surrounding yantra lines (`scratch/raghuveer/watermark_center_removed_400.png`), which is a worse defect at print size than keeping them. They sit behind the body columns and are illegible without magnification. This follows the "keep as drawn" branch of the undecided watermark-lettering rule and needs the owner's visual confirmation.
2. **hi/mr titles drop the parenthetical.** English shows `Raghuveer (owner to confirm)`; `रघुवीर` carries no marker for grammatical reasons. If the English provisional marker is dropped later, the translations need no change.
3. **Strategy B, not A**: the oval reaches 46.5 px below its opening and 19–21 px sideways, into the text box. Strategy B lets the header (invocation, kicker, name) use the band under the emblem while the oval floats beside it, instead of starting the whole block at the oval's foot (y 365.5); the body starts at the same height either way, so this is a visual choice at the head, not a fit saving. The float plus `headerMaxWidth: 433` reuses an existing repo pattern (`vinayak`, `annapurna`, `balaji-namam`).
4. **Moulding 46**, not the 14 px default — the jewelled rim genuinely reaches 46.5 px toward the body.
5. **Dense kit by slug, not a new component.** Raghuveer joins the same `slug === ...` conditions as `durga-simha` (lineHeight 1.1, name 24/1.1, h2 14, section margin 2, columnGap 16, header margin 4) — the established mechanism when a frame needs the denser set, with no new component or layout kind.
6. **`rule` is decorative gold, not a text colour.** `#BA945E` on `#F6EFDD` is ~2.5 : 1; it is only the h2 underline, matching the art. All text uses accent or ink.
7. **~95 dpi source.** The 1.955× upscale is soft; a ≥1588 px original would only need `npm run frames` re-run.
8. **Crop is page-bounds + 2 px**, wider than `dhanu`'s — chosen from this image's measured page rectangle, not copied from a sibling.

## Sibling differentiation
`kodanda` is a pale field with an enamel sun motif and a bow-and-arrow border; `dhanu` is a terracotta bow inside a sun disc with a fine double rule. Raghuveer is the only Ram page with: a warm cream field inside a **double crimson** border + gold **corner sunbursts** and side cartouches; a **jewelled sun-and-bow emblem** at the head; a **jewelled oval** portrait frame top-right; and a large faint **yantra with lettering** behind the details. The blurb names the border, emblem, oval and yantra explicitly.

## Questions for the owner
1. Confirm the name **`Raghuveer`** and whether the English title should keep `(owner to confirm)`. The 433 px header field held the 60-char fixture name without overflowing, so any reasonable variant also fits.
2. **Watermark-centre lettering**: keep as drawn (current) or remove? Removal is possible but visibly smears the yantra; if removal is required, the cleanest route is a fresh source without the lettering rather than paint-out.
3. **Higher-resolution source?** 864 px forces a 1.955× upscale; a 1588 px+ original would sharpen the gold linework and remove the softness.
4. **Real test print** (home inkjet) for the watermark strength behind the body text and the gold hairline visibility on cream. These are art properties, not something the screen can settle.

## Phase 6 loops
One loop. The row was written with the dense kit already in place, and the full `npm run fit` pass after the final edits was green in all three locales; no size, top or leading change was needed. The only adjustment was `headerMaxWidth: 433` to keep a wrapped long name out of the oval — proven by the long-name check, not by fit. No remaining discrepancies: the box clears every drawn ornament by ≥ 8 CSS px, body text ends ≥ 21 px above the bottom sunburst rays, and nothing overflows at maximum load in any locale.

## Evidence paths
- `scratch/raghuveer/triage_metrics.json` — source/page geometry and dpi.
- `scratch/raghuveer/overlay_supplied_50pct.jpg`, `overlay_removed_50pct.jpg` — supplied art vs the lettering-removal trial.
- `scratch/raghuveer/overlay_reference_50pct.png`, `overlay_geometry.png` — render-vs-art overlay and box geometry.
- `scratch/raghuveer/oval_rim_2x.png`, `source_oval_4x.png`, `photo_opening_200.png` — oval rim measurement and photo fill.
- `scratch/raghuveer/watermark_center_{supplied,removed}_400.png`, `watermark_lettering_contrast.png` — lettering decision evidence.
- `scratch/raghuveer/print_br_4x.png`, `br_outside_400.png`, `edge_{top,bottom,left,right}_400.png` — no sparkle, print-safe margins.
- `scratch/raghuveer/render_{en,hi,mr}.png` (794 × 1123 samples) and `scratch/raghuveer/shots/` (max/long/photo/no-photo renders, `matrix.txt`).
- `reference/raghuveer-verify.ts` — 34-check maximum-load runner; `reference/max-data.ts` — fixture.
- `assets/frames/raghuveer.jpg`, `public/frames/raghuveer.jpg`, `proofs/raghuveer.pdf`.
