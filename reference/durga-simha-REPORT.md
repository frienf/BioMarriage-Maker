# Durga Simha — completion report

**Summary.** Durga Simha is a new devotional chitra template (`durga-simha`): the owner's 864 × 1232 page design as the A4 image, only live text and the photo laid over it. The sparkle is painted out, the art is scaled uniformly onto a white 1588 × 2246 canvas with ≥ 20 CSS px clear on every side, and the maximum-load biodata measures exactly 1123 px in en, hi and mr. All repo checks pass. Nothing else's rows, frame images or components were touched; the `durga` DEV_THEMES motif is unchanged.

## Files changed (this session)
- `scripts/prepare-frames.ts` — `durga-simha` prep entry (sparkle box + feather, 1508/864 scale, white canvas). Reused the pipeline; nothing forked.
- `src/templates/chitra-frames.ts` — `CHITRA_FRAMES['durga-simha']` row, appended at the end of the map, with the measurement comment block.
- `src/templates/chitra.tsx` — `durga-simha` added to the Devanagari-numerals list (mr/hi) and to the existing slug-scoped dense kit (lineHeight 1.1, name 24 px/1.1, h2 14 px/1.15, section margin 2, columnGap 16, header margin 4). No new component or layout kind.
- `src/templates/catalog.ts` — `TEMPLATES` row appended at the end of the chitra block (collection devotional, layout chitra, docLocales ALL, pages 1, PRICE.standard) + `hi` and `mr` entries in `TEMPLATE_TRANSLATIONS`.
- `tests/chitra-frames.test.ts` — two tests (outer-40-print-px safety band; motif/path/template/contrast assertions).
- New binaries: `assets/frames/durga-simha.jpg` (print, outside `public/`) and `public/frames/durga-simha.jpg` (600 px preview).
- Untracked scratch: `reference/durga-simha.jpg` (copy of the reference, never committed), `reference/durga-simha-*.{mjs,ts,png,jpg,md}`, `reference/durga-simha-shots/`.

## Source, scale, upscale, sparkle removal, final dimensions
- Source `Design Template/image_8890b8fd.jpg`: 864 × 1232, ratio 0.7013 (**−0.82 %** off A4 0.7071), 104.5 dpi at A4.
- Upscale **1.7454×** (uniform, `lanczos3` + unsharp sigma 0.5). Art lands 1508 × 2150, centred on a pure white 1588 × 2246 canvas. Margins: **40 print px (20.0 CSS px) left/right, 48 print px (24.0 CSS px) top/bottom**. No stretch anywhere.
- The print copy is upscaled, not sharper — fine linework (Trishul stipple, bead rims, filigree) is soft but intact; no generative upscaler was used. Nothing was smeared at 200 % (checked: arch, Trishul, border).
- Sparkle: a translucent white four-point generator logo over the bottom-right pillar base and border, core ≈ x 784–831 / y 1152–1202 (source), halo to ≈ x 766–844 / y 1131–1219. Removed by compositing the flopped bottom-left corner through a feathered rounded-rect mask (box x 766, y 1131, w 78, h 88, feather 12, blur 3). Verified at 400 % (`reference/durga-print-star-4x.png`): no trace; the pillar base and corner read as drawn art. Pillar bases are ART and were rebuilt from the mirror, not invented.
- Print copy 1588 × 2246, 501 KB (JPEG q90) — under the 3 MB flag. Preview 600 × 849, 79 KB (q80).

## Measurements (print copy at 4×, 2 print px = 1 CSS px)
| item | print px | CSS px | evidence |
|---|---|---|---|
| opening (inside innermost gold rim) | x 1100–1357, y 258–630 | x 550, y 129, w 129, h 186 | rim inner face; flame-cusp apex at y 120 source (y 258 print) |
| frame outer extent (pillars + carved base) | x 1039–1415, y 184–704 | x 519.3–707.7, y 92.1–352.1 | pillar outer bead, apex finial, lotus-base bottom |
| border innermost gold line | x 148 / 1441, y 166 / 2084 | L 74, R 720.5, T 83, B 1042 | first paper pixel inside the rope band |
| Trishul-lotus group lowest pixel | — | ≈ 322 | source y 341, x ≈ 430 |
| bottom pillars | — | BL x ≤ 101, BR x ≥ 692, y ≈ 940–1043 | field-facing gold edge scan |
| watermark (Durga on lion) | — | ≈ x 463–693, y 759–1040 | line-drawing pixels |
| text box | — | x 112–682, y 368–1033 | border 74/720.5, pillars 101/692, border bottom 1042 |

**Slot path** (relative to slot origin 549.3, 129.2; bbox 129 × 186):
`M 0 185.8 L 0 71.6 L 4.4 65.5 L 3.5 44.5 L 7.9 39.3 L 12.2 37.5 L 12.2 29.7 L 14.0 26.2 L 18.3 21.8 L 28.8 19.2 L 30.5 17.5 L 30.5 14.8 L 32.3 12.2 L 35.8 9.6 L 56.7 4.4 L 63.7 0.0 L 76.8 6.1 L 90.8 8.7 L 97.7 14.0 L 98.6 18.3 L 108.2 20.9 L 112.6 23.6 L 116.1 28.8 L 116.9 32.3 L 116.1 36.7 L 120.4 39.3 L 124.8 44.5 L 125.7 52.4 L 124.8 53.2 L 123.9 62.8 L 126.5 69.8 L 129.2 72.4 L 129.2 185.8 Z`

Opening vs drawn inner edge: within ~0.1 CSS px on the flat bottom and ~0.5 CSS px on the vertical walls; ≤ ~1.5 CSS px along the cusps (overlay check, below). The apex is a single flame-cusp — traced point-by-point.

**Moulding = 37 CSS px** = the carved lotus base reach past the opening (slot bottom CSS 315 → base bottom CSS 352). Right and left pillars reach ~30 CSS px, sideways — neither faces the text box. Much larger than the 14 px default, as the brief predicted. Drives `clearance` (moulding + 16 = 53); `slotSpacer` returns null.

**Strategy A**: text.top = 368 (slot bottom 315 + clearance 53). The header centres under the Trishul-lotus group (lowest painted pixel y ≈ 322); no float spacer. Strategy B was not needed; strategy C not needed beyond the repo-floor size.

**Fit result**: sample fits (`npm run fit` → `durga-simha/en|hi|mr 1123px`, all templates pass). Absolute maximum load (every optional field, four siblings, three education rows, ~150-char expectations): exactly 1123 px in en/hi/mr, identical with a 62+ char name (`reference/max-data.ts`). Body size **13** (the repo floor; `tests/chitra-frames.test.ts` permits 13–14.5).

## Text-area and colour data
- text: `{ top: 368, right: 112, bottom: 90, left: 112 }` CSS px. Clears the border's inner gold line by 38/38/9 px; clears the bottom pillars by ~11 px; contains nothing within 20 CSS px of the sheet edge.
- paper `#FDF6E0` (field avg 253,246,224); accent `#74152A` (10.32 : 1 vs paper; the sampled frame gold reads ~3.0 : 1 and misses the 4.5 floor, so it was darkened — but into the border maroon, which is in-art, not a foreign hue); rule `#8A6A35` (4.63 : 1, sampled frame gold family; decorative only); ink `#2B2116` (14.59 : 1).
- Blurb (en): "Cream field inside a rich maroon temple-style border, a golden Trishul with twin lotuses at the head, an ornate multi-foil arch for the portrait, and a faint Goddess Durga seated on her lion behind the details." hi/mr translated (title `दुर्गा सिंह` both).

## Verification matrix (all via dev server on :3000)
| check | en | hi | mr |
|---|---|---|---|
| max load scrollHeight == 1123 | PASS 1123 | PASS 1123 | PASS 1123 |
| max load + 60+ char name | PASS 1123 | PASS 1123 | PASS 1123 |
| sample page | PASS | PASS | — |
| no-photo (empty niche), max load | — | PASS 1123 | — |
| photo portrait / square / landscape, 50% 50% position | PASS 1123 | — | — |
| invocation Devanagari (`॥ ॐ दुं दुर्गायै नमः ॥`) | PASS | PASS | PASS |
| Devanagari digits in document (`₹२५,००,०००`, `६:४०` hi sample, `सकाळी ६:४०`) | PASS en latin (`6:40 am`) | PASS | PASS |
| header clears Trishul group and arch (top ≥ 368) | PASS | PASS | PASS |
| photo fills arch, no cream hairline at 400 % | PASS (byte-identical to empty render below the rim) | | |
| watermark legibility over lower text | PASS (ink 14.6:1; line drawing untouched) | | |
| sparkle gone | PASS (400 % crop) | | |
| margin ≥ 20 CSS px, all sides | PASS (40 print px sides, 48 top/bottom; zero art in the band) | | |
| gallery card at 200 px | PASS (`reference/durga-simha-card-200.jpg`) | | |
| PDF: one page, one data-URI image, print background | `proofs/durga-simha.pdf` — 1 page, 1 `/Subtype /Image`, 521 KB | | |
| `npm test` | 142 pass (incl. 2 new durga-simha tests) | | |
| `npm run fit` | every template fits; durga-simha 1123 in en/hi/mr | | |
| `npm run proofs` | 80 of 80 PDFs; no raster-over-text warnings | | |
| `npm run lint` / `npm run typecheck` | clean / clean | | |

Overly strict pixel checks issued at the boundaries: the repo's own safety-band samples (x 0/20/38/1549/1570/1587) all ≥ 245; the art's outermost drawn pixel is at exactly 40 print px (20.0 CSS px). The one visible "hairline" under the arch bottom is the frame's own drawn inner antialias, present identically in the empty state — art, not a defect.

## Deviations from the reference brief (all minor)
1. **Trishul group position**: the brief said x 280–480 / y 50–220; the file has x 334–529 / y 101–341. Measured and used as found.
2. **Opening position**: brief ≈ x 600–800 / y 80–290; the file (and print copy) have opening x 607–755 / y 120–334 source → CSS x 549–679 / y 129–315. 
3. **Moulding 37, not 14** — forced by the carved lotus base (see above).
4. **text.left/right = 112, not "14 px inside the border"** — the border's inner line is at 74/720.5, so 112 clears it by 38 px; the tighter binding constraint is the bottom pillars (BL right edge ≈ 101, BR left edge ≈ 692). The extra margin is deliberate.
5. **Size 13, not 14** — the maximum load overflowed by 246/137/153 px at 14 (en/hi/mr); the repo permits 13 with fit evidence, and the dense settings are slug-scoped.
6. **text.top 368, not 369** — en overflowed by exactly 1 px; one pixel buys the full fit; `slotSpacer` still returns null (368 ≤ 368).
7. **Accent** is the maroon, not a gold — golds read ~2–3 : 1 on this cream; maroon is in-art and reaches 10.3 : 1.
8. **No plate** — this art bakes no name bar, so no plate was added; nothing to paint out besides the sparkle.
9. **Invocation** comes from the `durga` theme unchanged (`॥ ॐ दुं दुर्गायै नमः ॥`).

## Sibling differentiation
`durga-trishul` is a torn maroon panel + cream lower field with a Durga-face Trishul and an oval frame; `durga-yantra` is charcoal Art-Deco panels + a chamfered frame + hexagram yantra; the devotional `durga` layout is red hibiscus borders + a kalash watermark and no photo frame. Durga Simha is the only page with: cream field + rich maroon temple border with rope/bead bands + short temple pillars in the bottom corners + a Trishul with **two full lotuses** (no Durga face on the emblem) + a multi-foil cusped arch with carved pillars and base + a lion-vahana Durga watermark lower-right. Blurb names the Simha/lion theme explicitly.

## Questions for the owner
1. Confirm the name **"Durga Simha"** (shown as `Durga Simha` / `दुर्गा सिंह`); alternatives: `Simha` is a generic lion epithet — if you prefer `Durga Simhavahini` the title needs a body-width check at 24 px.
2. **Higher-resolution source?** The 864 px original forces a 1.75× upscale; it is soft but printable — a 1588 px+ original would require only a re-run of `npm run frames`.
3. **Real test print** (home inkjet) for the watermark strength and the gold-on-cream 4.5 : 1 accent (the printantialias is why the accent was moved to maroon); the repo's tileOpacity guidance does not apply here (no tiled watermark in this art).
4. The hi blurb uses `सिंह` for the lion; if you prefer `शेर`, say so.

## Phase 6 loops
One loop only. Initial render at size 14 (default leading) overflowed the maximum load; after size 13 + dense kit it was +1 px (en), closed by `text.top` 368. No remaining discrepancies: the path sits on the rim within 1.5 CSS px everywhere, nothing overflows, nothing touches ornaments.

## Overlay and screenshot paths
- `reference/durga-simha-overlay-50pct.png` (1588 × 2246, render at 50 % over the prepared art)
- `reference/durga-simha-overlay-794.png` (794 × 1123)
- `reference/durga-simha-overlay-apex-3x.png`, `reference/durga-simha-overlay-spring-4x.png` (path-vs-rim zooms)
- `reference/durga-simha-shots/max-{en,hi,mr}.png`, `long-{en,hi,mr}.png`, `photo-{portrait,square,landscape}.png`, `sample-hi-empty.png`, `max-hi-nophoto.png`, `matrix.txt`
- `reference/durga-print-100.jpg`, `durga-print-arch-200.jpg`, `durga-simha-trishul-200.jpg`, `durga-print-star-4x.png`, `durga-simha-card-200.jpg`
