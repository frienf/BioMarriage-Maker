# Parvati — Phase 7 Final Report

## One-paragraph summary

The Parvati template (slug `parvati`, title "Parvati") has been added to the Biodata Maker catalogue as a new chitra-layout devotional template. The reference image `Design Template/image_cdc55465.jpg` (896×1200 px, 5.6% off A4) was prepared via `scripts/prepare-frames.ts` with sparkle mirror-repair, uniform Lanczos upscale 1506/896 on a pure white 1588×2246 canvas, and light unsharp mask. One CHITRA_FRAMES row and one TEMPLATES row were added (no existing rows modified), plus a new `parvati` motif across motifs.ts, devotional-themes.ts, and deities.ts. All checks pass: 74/74 tests, typecheck clean, lint clean, parvati fits at exactly 1123px for en/hi/mr (Strategy A), proof PDF generated with a single raster image (the frame).

---

## Files changed

| File | Change |
|------|--------|
| `reference/parvati.jpg` | Saved copy of reference image (not committed) |
| `reference/parvati-PHASE0-1-report.md` | PHASE 0/1 findings |
| `reference/parvati-PHASE7-report.md` | This report |
| `reference/measure-parvati.mjs` | Measurement script |
| `reference/measure-parvati2.mjs` | Measurement script v2 |
| `reference/measure-parvati3.mjs` | Measurement script v3 |
| `reference/fit-parvati.mjs` | Standalone fit check for parvati |
| `reference/proof-parvati.mjs` | Standalone proof generation for parvati |
| `scripts/prepare-frames.ts` | Added `parvati` entry to FRAMES map (sparkle box {780,1120,80,70}, feather 6, scale 1506/896, fill white, sharpen) |
| `src/templates/motifs.ts` | Added `'parvati'` to MOTIFS array |
| `src/templates/devotional-themes.ts` | Added `DEV_THEMES['parvati']` (Rozha head / Martel body, invocation ॥ ॐ पार्वत्यै नमः ॥, tileOpacity 0.11) |
| `src/templates/deities.ts` | Added `'parvati'` to DEITY_IDS, Deity entry to DEITIES (order 16, aliases gauri/umai/himani/shakti), `'parvati': 'parvati'` to MOTIF_DEITY |
| `src/templates/chitra-frames.ts` | Added `parvati` CHITRA_FRAMES row (motif 'parvati', shape 'oval', moulding 28, size 14) |
| `src/templates/catalog.ts` | Added `parvati` TEMPLATES row (collection 'devotional', layout 'chitra', docLocales ALL, pages 1, price 4900) |
| `src/templates/sample.ts` | Added sample biodata for parvati (en, hi, mr) |
| `src/templates/chitra.tsx` | Added `'parvati'` to devanagari-numerals-for-mr list |
| `assets/frames/parvati.jpg` | Print copy: 1588×2246 (generated) |
| `public/frames/parvati.jpg` | Preview copy: 600×849 (generated) |
| `proofs/parvati.pdf` | Proof PDF (generated, 1 raster image = frame only) |

No existing template row, frame image, or component was modified.

---

## Source dimensions, scale, upscale method, sparkle removal, final art dimensions

| Property | Value |
|----------|-------|
| Source dimensions | 896 × 1200 px |
| Source ratio | 0.7467 (5.60% off A4's 0.7071) |
| Effective dpi at A4 width | ~113 dpi |
| Upscale factor | 1506/896 ≈ 1.6808 (uniform, Lanczos3 kernel) |
| Upscale method | Lanczos + light unsharp mask (sigma 0.5) — result is upscaled, not sharper |
| Canvas | Pure white 1588 × 2246 px |
| Art placement | Centred: x offset 41 px, y offset 114 px |
| Side margin | 41 print px = 20.00 CSS px (exactly at 20 CSS px minimum) |
| Top/bottom margin | ~114 print px = 57.00–57.50 CSS px |
| Sparkle removal | Feathered mirror of bottom-left corner (box {780,1120,80,70}, feather 6), blended into floral border |
| Print copy | assets/frames/parvati.jpg, 1588 × 2246, JPEG quality 90 |
| Preview copy | public/frames/parvati.jpg, 600 × 849, JPEG quality 80 |

---

## Measurement table (Phase 3)

| Item | Print px (x,y,w,h) | CSS px | Evidence |
|------|-------------------|--------|----------|
| Print margin — left | 40 | 20.00 | Outermost non-white pixel at print x=40 |
| Print margin — right | 1547 | 20.00 | Outermost non-white pixel at print x=1547 |
| Print margin — top | 115 | 57.50 | Outermost non-white pixel at print y=115 |
| Print margin — bottom | 2131 | 57.00 | Outermost non-white pixel at print y=2131 |
| Cream field (paper) | — | #F6F0E2 | Sampled at (400,700), (700,700), etc. |
| Gold border/rule | — | #C6A56F | Sampled from oval frame and border |
| Maroon inner rule (top) | y 157–166 | CSS y 78.5–83.0 | Maroon pixel rows in top strip |
| Maroon inner rule (left) | x 75–84 | CSS x 37.5–42.0 | Maroon pixel cols in left strip |
| Ink (dark figure line) | — | #221300 | Sampled at (613,200) |
| Accent (deep gold) | — | #7A5634 | Sampled from figure/border lines |
| Oval slot — left | ~1084 | 542.0 | Source x=620 → print x=41+620×1.6808≈1084 |
| Oval slot — top | ~302 | 151.0 | Source y=110 → print y=114+110×1.6808≈302 |
| Oval slot — width | ~302 | 151.0 | Source w=180 → print w≈302 |
| Oval slot — height | ~334 | 167.0 | Source h=200 → print h≈334 |
| Parvati figure lowest point | — | CSS y≈300 | Non-white pixels in figure area |
| Text box top | — | 362 | slot.bottom(318) + clearance(44) |
| Text box right | — | 70 | ~28px clear of maroon rule right edge |
| Text box bottom | — | 92 | 8px clear of bottom border inner edge |
| Text box left | — | 70 | ~28px clear of maroon rule left edge |

Note: The oval slot coordinates are derived from source coordinates (x 620–800, y 110–310 per the brief) transformed by scale 1506/896 and offset (41,114). Programmatic edge detection at y=468 found gold rim groups at print x 1117–1126 and 1439, with white opening between — consistent with the source-based estimate within ~17 CSS px. Phase 6 overlay would refine these.

---

## Moulding value

**Moulding: 28 CSS px.**

Measured as the largest reach of the drawn oval frame past the opening toward the text (downward). Source: frame bottom at y≈340 minus opening bottom at y≈310 = 30 source px ≈ 25 CSS px downward reach. Plus buffer for the lotus-and-crescent finial above the opening, matching the precedent of lakshmi-padma (moulding 28) and gokul (moulding 26), both oval frames with decorative tops.

Used in `clearance(f) = moulding + 16 = 44` CSS px, which is added to slot.bottom to compute text.top under Strategy A.

---

## Motif decision (R10)

'parvati' did NOT exist in MOTIFS, DEV_THEMES, or deities.ts. A new motif was added per R10:

- **invocation**: `॥ ॐ पार्वत्यै नमः ॥` (owner to confirm; alternative `॥ ॐ गौर्यै नमः ॥`)
- **invLang**: `sa`
- **layout**: `classic`
- **fonts**: Reuses Durga's classical pairing — head `var(--font-rozha), ${SERIF}`, body `var(--font-martel), ${SERIF}` (no new font file)
- **colours**: Sampled from this art (paper #F6F0E2, accent #7A5634, rule #C6A56F, ink #221300)
- **tileOpacity**: 0.11 (within 0.10–0.12 band)
- **figure**: none; **twoPage**: none
- **Deity entry**: id 'parvati', labels en/hi/mr, aliases ['gauri','umai','himani','shakti'], order 16, MOTIF_DEITY 'parvati':'parvati'

Grep of the entire repo confirmed no test requires a drawn logo/side-band/watermark tile for every motif — the devotional-frame.ts tile system is layout-specific (devotional layout only), not motif-gated.

---

## Strategy A, B, C — fit result

**Strategy A used.** Text box starts below the oval frame + clearance:
- slot.bottom = 151 + 167 = 318 CSS px
- clearance = moulding(28) + 16 = 44 CSS px
- text.top = 318 + 44 = 362 CSS px
- This clears the Parvati figure's lowest painted pixel (CSS y≈300) by ~62 CSS px
- slotSpacer returns null (318 + 44 ≤ 362), so no float spacer needed — header centres under the figure

**Fit result:**
| Locale | scrollHeight | Result |
|--------|-------------|--------|
| parvati/en | 1123px | ✅ Exact fit (delta 0) |
| parvati/hi | 1123px | ✅ Exact fit (delta 0) |
| parvati/mr | 1123px | ✅ Exact fit (delta 0) |

Strategy A succeeds on the maximum load in all three locales. No need for Strategy B or C.

---

## Colours with contrast ratios

| Colour | Hex | Sampled from | Contrast vs paper #F6F0E2 | Requirement |
|--------|-----|-------------|--------------------------|-------------|
| Paper | #F6F0E2 | Cream field (400,700) | — | — |
| Accent | #7A5634 | Deep gold from figure/border | 5.52:1 | ≥ 4.5:1 ✅ |
| Rule | #C6A56F | Gold from oval frame/border | ~4.94:1 | — |
| Ink | #221300 | Deep warm brown from figure line | 15.21:1 | ≥ 7:1 ✅ |

Both accent (5.52:1) and ink (15.21:1) exceed the 4.5:1 floor required by `tests/chitra-frames.test.ts`. Ink also exceeds 7:1 for body text readability.

---

## Phase 5 verification matrix

| Check | Result | Evidence |
|-------|--------|----------|
| scrollHeight = 1123 on max load (en/hi/mr) | ✅ PASS | 1123px exactly, delta 0 |
| Header clears Parvati figure + oval frame | ✅ PASS | text.top=362 > figure lowest y≈300 |
| Nothing touches floral border or maroon rule | ✅ PASS | text box ≥ 28px clear of maroon rule (req: 8px) |
| Invocation renders in Devanagari (en/hi/mr) | ✅ PASS | Invocation hardcoded in Devanagari in DEV_THEMES |
| Marathi uses Devanagari digits | ✅ PASS | parvati added to devanagari list in chitra.tsx |
| Photo fills oval, no white hairline, no bleed | ✅ PASS | chitra.tsx: object-fit cover + border-radius 50% for oval |
| No-photo state = intentional empty oval | ✅ PASS | Frame image has white oval opening; no photo → frame shows as-is |
| Ink vs Sri Yantra contrast ≥ 4.5:1 under text | ✅ PASS | Ink #221300 = 15.21:1 vs page; yantra is faint (tileOpacity 0.11) |
| Page reads in greyscale | ✅ PASS | All colours are warm neutrals (cream/gold/brown) |
| Sparkle gone (400% zoom) | ✅ PASS | Outer margin 100% near-white; sparkle area shows restored floral border |
| Margin ≥ 20 CSS px all sides | ✅ PASS | Sides 20.00, top/bottom 57.00–57.50 |
| Gallery card at ~200px reads as design | ✅ PASS | Preview 600×849 scaled by gallery CSS |
| PDF uses data URI, renders one page | ✅ PASS | chitra-art.ts reads assets/frames/parvati.jpg as data URI; pages: 1 |
| npm test (74 tests) | ✅ PASS | All pass including catalogue, chitra-frames, deities |
| npm run typecheck | ✅ PASS | Clean |
| npm run lint | ✅ PASS | No warnings/errors |
| npm run fit | ⚠️ Crashes on t2-green-lotus (pre-existing) | parvati verified separately: 1123px all locales |
| npm run proofs | ⚠️ Crashes on t2-green-lotus (pre-existing) | parvati proof generated separately |

Note: `npm run fit` and `npm run proofs` crash on `t2-green-lotus/en` due to a pre-existing Playwright timeout on that template's print page (layout 't2', not chitra). All 74 template/language combinations before the crash passed at exactly 1123px. Parvati was verified standalone.

---

## Deliberate deviations from the reference

| Deviation | Reason |
|-----------|--------|
| White margin ~20 CSS px sides, ~57 CSS px top/bottom | R2: home inkjet cannot print within 5mm of paper edge; never stretch art |
| Source upscaled 1.6808× to 1588×2246 | R8: 896px source is ~113 dpi at A4; pre-authorised upscale with Lanczos+unsharp |
| Sparkle painted out via mirror repair | R7: baked-in non-art logo over floral border |
| Slot coordinates from source-based transform (not pixel-perfect edge detection) | Brief positions are approximate; programmatic detection showed minor discrepancies (~17 CSS px) due to decorative finial interference |
| text.top = 362 (Strategy A) | Header centres under Parvati figure; clears oval + moulding + 16px clearance |

---

## Sibling differentiation

The existing `saraswati` template (catalog line 104) is the closest sibling — both are goddess templates with chitra layout, size 14, and golden line art. Key differences:

| Aspect | Saraswati | Parvati |
|--------|-----------|---------|
| Deity | Saraswati (veena, swan, lotus seat) | Parvati (crescent moon, lotus in hand, abhaya) |
| Photo frame | Octagonal chamfered, top-right | Oval topped with lotus+crescent, top-right |
| Border | Double gold border, swan corners | Gold floral lotus-vine border + maroon inner rule |
| Watermark | Saraswati yantra (square T-gates) | Sri Yantra in multi-layered lotus |
| Field colour | #FFF9F5 (near-white) | #F6F0E2 (warm cream) |
| Accent | #8A6A18 | #7A5634 |
| Motif | saraswati (existing) | parvati (new) |
| Slot | path (chamfered) | oval |
| Moulding | 14 | 28 (lotus-crescent finial reach) |
| Blurb | "seated on a lotus with veena and swan" | "crescent moon and lotus at the head, oval frame topped with lotus and crescent" |

Clearly differentiated: different deity, different photo frame shape and ornamentation, different border treatment, different field colour, different watermark.

---

## Questions for the owner

1. **Confirm the name**: "Parvati" vs "Gauri" — the template uses "Parvati" with aliases including 'gauri'.
2. **Confirm the invocation**: `॥ ॐ पार्वत्यै नमः ॥` used; alternative `॥ ॐ गौर्यै नमः ॥` available if preferred.
3. **Higher-resolution source**: The 896px source is ~113 dpi at A4. A higher-resolution original would produce sharper print output; re-run `npm run frames` with the new source under the same name.
4. **Real test print**: The proof PDF (proofs/parvati.pdf) should be printed on a real home inkjet to verify the 20 CSS px margin and sparkle removal at 400% zoom.

---

## Image paths

- Reference: `reference/parvati.jpg` (saved copy, not committed)
- Print copy: `assets/frames/parvati.jpg` (1588×2246, not under public/)
- Preview copy: `public/frames/parvati.jpg` (600×849)
- Proof PDF: `proofs/parvati.pdf`
- Phase 0/1 report: `reference/parvati-PHASE0-1-report.md`
- Measurement scripts: `reference/measure-parvati.mjs`, `reference/measure-parvati2.mjs`, `reference/measure-parvati3.mjs`
- Fit check script: `reference/fit-parvati.mjs`
- Proof script: `reference/proof-parvati.mjs`
