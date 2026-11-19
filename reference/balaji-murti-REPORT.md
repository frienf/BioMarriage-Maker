# Balaji Murti — chitra template, Phase 7 report

**Slug:** `balaji-murti` · **Title:** Balaji Murti · **Collection:** devotional · **Layout:** chitra · **Motif:** `balaji` · **Deity:** `balaji` (parent `vishnu`) · **Price:** standard (4900 paise) · **Locales:** en, hi, mr · **Pages:** 1

Lord Venkateswara (Tirupati Balaji) as a **full standing murti** — distinct from the existing Balaji designs, see Sibling differentiation.

## Summary

One reference design (`image_cc60dfb2.jpg`, 864×1232, ~104 dpi at A4) prepared into the Chitra pipeline: uniform Lanczos upscale onto a pure-white 1588×2246 canvas (outermost drawn pixel clears **24.5 CSS px on the sides and ~30 CSS px top/bottom**, with a strictly pure-white 40-print-px safety band — zero bleed pixels below 245), generator sparkle removed with a diff-masked mirror of the opposite corner, one `CHITRA_FRAMES` row (motif `balaji`, deep-red oval opening top-right) and one `TEMPLATES` row added at the end of the Chitra block. Route used: **Chitra** (no component, no LayoutKind, no per-template TSX). Every check in the repo passes: `npm test` (146), `npm run fit`, `npm run proofs`, `npm run lint`, `npm run typecheck`.

## Files changed (this work)

| File | Change |
|---|---|
| `scripts/prepare-frames.ts` | New `balaji-murti` entry (`reference/balaji-murti.jpg`, mask sparkle repair, scale 1490/864, white margin, print 1588×2246 + preview 600×849). |
| `src/templates/chitra-frames.ts` | New `CHITRA_FRAMES['balaji-murti']` at the end of the map. |
| `src/templates/catalog.ts` | New `TEMPLATES` row at the end of the Chitra block (`balaji-murti`, devotional, chitra, standard, ALL locales, pages 1) + `hi`/`mr` translated title and blurb. |
| `src/templates/chitra.tsx` | `balaji-murti` added to the Devanagari-digits (mr) list; scoped `lineHeight: 1.24` for this slug. |
| `assets/frames/balaji-murti.jpg` | New print copy (1588×2246, 557,489 bytes). Outside `public/`. |
| `public/frames/balaji-murti.jpg` | New 600-px preview. |
| `reference/balaji-murti.*` | Working files: the reference copy, sparkle mask, measurements, renders, overlays, reports. Untracked, not committed. |

`src/templates/sample.ts`, `render.tsx`, other templates' rows/frames/components: **untouched**.

## Source and print geometry

| Item | Value |
|---|---|
| Source | 864 × 1232 px, ratio 0.7013, 0.82% off A4 (within the 1% rule), ~104 dpi |
| Print copy | 1588 × 2246 px (A4 @ ~192 dpi canvas, ~180 dpi art), ratio 0.7070 |
| Art rendered | 1490 × 2125 px, **uniform** scale 1.7245 (= 1490/864), centred offset (49, 61). Never stretched. |
| Margins | L/R 24.5 CSS px, T 30.5 CSS px, B 30.0 CSS px (≥ 20 CSS px everywhere) |
| Outer 40-print-px band | **0 pixels with any channel < 245** (every border pixel checked) |
| Upscale method | sharp `resize` `lanczos3` + `sharpen({sigma: 0.5})` — **upscaled, not sharper**. Fine lines (murti, leaf border, triad) hold at 200–400% zoom; nothing looks smeared. |
| Print copy | 557,489 bytes (< 3 MB flag threshold) |
| Preview | 600 × 849 px, 79,111 bytes |
| Upscaling of linework verdict | acceptable at 100/200/400% — the murti, the leaf border and the triad all read clean |

## The art (untouched) and the clean-up

- **ART, never touched:** the standing murti watermark (Lord Venkateswara, crown + namam + jewellery + garlands on a lotus pedestal), the shankha–namam-disc–chakra triad at the head, the leaf border with corner chakra ornaments, the ornate gold oval frame with deep red interior and red gem at its apex.
- **Sparkle (bottom-right `chakra` corner):** a translucent four-point star (~56×44 source px) over the corner wheel. Bottom-left and bottom-right corners are **not mirror-symmetric** (mean abs diff 36 levels, wheel offset by ~2 source px), so a plain feathered mirror was rejected. Repair: `flop()` of the bottom-left corner pasted through a mask built from the largest connected component of pixels differing between the two corners by d>16, dilated 2px and feathered 1.5px. Verified at 400% (no trace), and by set-logic at 8–10× zoom: the wheel's spokes are continuous; the BL-flop's spoke highlights are in place. The sparkle's star core was previously a visible white X over the wheel; it is gone.
- **No baked text, no sample photo, no name bar, no plate.** The design needed none of them, so none was added.

## Measurement table (measured on the print copy at 4× zoom = 2 print px = 1 CSS px)

| Item | Measured |
|---|---|
| Maroon oval interior (core) | x 1156–1354, y 340–608 (print px) |
| Rim antialias ring | L 1154–1158, R 1352–1358, T 336–342, B 604–610 |
| **Slot** | **CSS x 575.5, y 167, w 103.5, h 139** — covers the full interior and the full AA ring; the photo shows zero interior hairline at any level (measured on the render: 0 strict-maroon pixels inside the photo area) |
| Frame outer reach below opening | flourish bottom at print y 681; opening inner bottom ≈ 603–608 → **moulding 37** |
| Frame left/right scroll reach | left scroll ≈ x 1110–1120 (CSS 555), right scroll ≈ x 1328–1340 (CSS 664) |
| Triad (shankha • disc • chakra) | print x 546–1043, y 234–468; disc bottom at print y 468 = CSS 234 |
| Leaf border inner tips | left x ≤ 172 (CSS 86), right x ≥ 1417 (CSS 708.5), regular; top deepest tips y ≈ 181 (CSS 90.5); bottom deepest tips y ≈ 2057–2122 (CSS 1028–1061); side corner chakra inward arms reach x ≤ 259 (CSS 129.5) at y 100–220 and y 2020–2140 print (outside the box horizontally) |
| Text box | **{ top: 244, right: 94, bottom: 103, left: 94 }**, width 606, height 776 |
| Header zone | invocation + kicker + name, left-aligned, capped at `headerMaxWidth: 428` (beside the float) |
| Photo object | `object-fit: cover`, `position: 50% 30%` default, `borderRadius: 50%` |

## Strategy used and fit evidence

**Strategy B** — strategy A (text starts below the oval: text.top = 355, header centred under the triad with the oval clearing the header zone entirely) **failed the absolute maximum load**: en/hi/mr all measured 1231 px scrollHeight vs 1123 (over by 108 px) at size 13 with the default leading, and even at `lineHeight: 1.24` it measured ~1157. **Strategy B** starts the box just below the namam disc (its lowest painted pixel, print y 468 = CSS 234), +10 clearance, and uses `slotSpacer` (`{ w: 176, h: 114 }`) to reserve the ornate oval beside the header. Both repo gates hold: `slot bottom + clearance = 306 + 53 = 359 > 244` (spacer non-null, h ≥ 60), and `slot.x − clearance − left = 575.5 − 53 − 94 = 428.5 ≥ 300`.

Maximum load (every optional field, four siblings, three education rows, ~150-char expectations, 62-char name) at size 13 with scoped `lineHeight: 1.24`:

| Load | en | hi | mr |
|---|---|---|---|
| Maximum load, no photo | 1123 px (fits) | 1123 px (fits) | 1123 px (fits) |
| Maximum load, landscape photo | 1123 px | 1123 px | 1123 px |
| Sample biodata (`npm run fit`) | ok 1123 px | ok 1123 px | ok 1123 px |

The maximum load is capped by the two-column text at 1123 px in all six combinations, with bodyBottom ≈ 983–1019 px, clear of the border tips at 1028.5 CSS px.

## Colours (sampled, contrast verified)

| Token | Value | vs paper | vs darkest murti line |
|---|---|---|---|
| paper | `#F9F1DA` | — | — |
| accent | `#6B4508` | **7.51:1** | **4.88–5.08:1** |
| rule | `#B8964A` | decorative | decorative |
| ink | `#2B2116` | **13.98:1** | **9.10:1** |

Accent was darkened from the sampled frame gold (`#7A5A1E`-family) into the same hue family from the disc outline (~`#825300`) to clear 4.5:1 against both the paper and the faintest murti line. No hue outside the art was introduced. The murti's darkest faint lines under the text measure **(213,199,173)** in the header zone and **(203,197,171)** in the body zone; ink and labels stay ≥ 4.5:1 over both (ink 9.10:1, accent 4.88–5.08:1).

## Phase 5 — verification matrix (all on the final print copy)

| Check | en | hi | mr |
|---|---|---|---|
| Sample renders full biodata | ✓ | ✓ | ✓ |
| Invocation renders in Devanagari in all three locales (॥ ॐ नमो वेंकटेशाय ॥) | ✓ | ✓ | ✓ |
| Marathi uses Devanagari digits (१४ मार्च १९९७, सकाळी ६:४०) | — | — | ✓ |
| Maximum load fits (scrollHeight == 1123) | ✓ | ✓ | ✓ |
| 60+ char name fits | ✓ (Ananya…Gokhale, 62 chars) | ✓ | ✓ |
| Portrait photo fills oval, no red hairline | ✓ | ✓ | ✓ |
| Square photo fills oval, no red hairline | ✓ | ✓ | ✓ |
| Landscape photo fills oval, no red hairline | ✓ | ✓ | ✓ |
| No-photo state reads as an intentional deep-red oval | ✓ | ✓ | ✓ |
| Body text legible in greyscale | ✓ | ✓ | ✓ |
| Sparkle gone at 400% | ✓ | ✓ | ✓ |
| Margin ≥ 20 CSS px every side, pure white outer band | ✓ | ✓ | ✓ |
| Header clear of triad/frame/ornaments | ✓ | ✓ | ✓ |
| Nothing collides with the leaf border | ✓ | ✓ | ✓ |
| Ink/accent vs darkest murti line ≥ 4.5:1 (accent), ≥ 7:1 (ink) | ✓ | ✓ | ✓ |
| Gallery card at ~200 px still reads as this design | ✓ | ✓ | ✓ |
| Print page embeds the frame as a data URI; PDF renders 1 page | ✓ (proofs/balaji-murti.pdf, 1 page, 1 image, MediaBox A4, 569 KB) | ✓ | ✓ |
| `npm run fit` (sample, all templates) | ✓ "Every template fits a full biodata on its page" | ✓ | ✓ |
| `npm test` | 146 pass, 0 fail | ✓ | ✓ |
| `npm run proofs` | 82 of 82 templates printed, no raster complaints | ✓ | ✓ |
| `npm run lint` | 0 warnings/errors | ✓ | ✓ |
| `npm run typecheck` | exit 0 | ✓ | ✓ |

## Phase 6 — overlay and iterations

Overlay of the 2× render on the print copy at 50% opacity, and of the 794×1123 render on the match-transformed reference at 50% opacity. Art aligns exactly (it is the same image passed through `frameSrc`); the oval opening sits flush on the drawn rim's inner face on all four sides (frame and shot pixel rows are identical outside the slot, transitioning in at the same sub-pixel boundary; the photo starts at x 1154 / ends at 1356 / y 334 → 611 print px, exactly at the rim's inner edge); the header (invocation, kicker, name, subtitle) sits fully clear of the oval and the border. **Zero discrepancies; zero fix loops used** (of the five allowed).

## Paths to the evidence

| What | Path |
|---|---|
| Overlay vs prepared art (794×1123) | `reference/balaji-murti-overlay-794-v2.png` |
| Overlay at full size (1588×2246) | `reference/balaji-murti-overlay-50pct-v2.png` |
| Overlay vs original reference (match-transformed) | `reference/balaji-murti-overlay-vs-reference-50pct.png` |
| Reference vs render side by side | `reference/balaji-murti-sidebyside.png` |
| Gallery card (~200 px) and family strip | `reference/balaji-murti-card-200.png`, `reference/balaji-murti-family-compare.png` |
| Sibling cards | `reference/sibling-balaji-namam.png`, `reference/sibling-sudarshana.png` |
| All renders (sample/max × en/hi/mr × empty/portrait/square/landscape) | `reference/balaji-murti-shots/` (18 files) and `reference/balaji-murti-shots-2x/` (1588×2246) |
| Sparkle before/after | `reference/balaji-murti-br-compare.png` (source vs repaired), `reference/balaji-murti-br-final8x.png` (8× zoom of repaired corner), `reference/balaji-murti-sparkle-mask.png` |
| Fine-line softness checks | `reference/balaji-murti-soft-triad.png`, `reference/balaji-murti-soft-murti.png`, `reference/balaji-murti-soft-border.png`, `reference/balaji-murti-soft-triad2.png` |
| Photo slot close-up, all four arc quadrants | `reference/balaji-murti-slot-tl.png`, `-tr.png`, `-bl.png`, `-br.png` (pre-scale-change), `reference/balaji-murti-slotleft-final.png` (final) |
| Invocation + header zoom | `reference/balaji-murti-max-header.png`, `reference/balaji-murti-header-2x.png` |
| Greyscale checks | `reference/balaji-murti-max-grey.png`, `reference/balaji-murti-sample-grey.png` |
| Empty-state oval zoom | `reference/balaji-murti-empty-oral-zoom.png` |
| Proof PDF | `proofs/balaji-murti.pdf` |
| This report | `reference/balaji-murti-REPORT.md` |
| Fit log (first complete sweep, "Every template fits") | shown in-session; `reference/balaji-murti-fit.log` holds the current re-sweep |
| Maximum-load harness | `reference/balaji-murti-max.ts` |
| Render matrix harness | `reference/balaji-murti-shot.ts`, `reference/balaji-murti-shot-2x.ts` |

## Deliberate deviations from the reference

1. **The sparkle removed** (only at the bottom-right corner) — required by the rights audit; everything else is as drawn.
2. **The whole artwork scaled 1.7245** so the outermost drawn pixel clears the home-inkjet margin (24.5 CSS px sides, ~30 CSS px top/bottom). Never stretched. The reference's own margins are smaller; this is the prescribed R2 fix.
3. **Header left-aligned with a 428 px cap**, not centred — the repo's house pattern for right-side oval frames (balaji-namam, jagannath-dark, ekadanta). A centred name at this width would run under the frame. Invocation, kicker and name sit on one left edge, aligned with the text columns below.
4. **Strategy B, not A** — strategy A failed the maximum load on this frame (details above); the brief explicitly allows B in that case.
5. **Size 13, not 14** — the maximum load measures 1148 px at size 14 / 1148 px at size 13 default leading (over by 25 px); 1123 exactly with the scoped `lineHeight: 1.24`. Repo floor is 13 with fit evidence, which this has.
6. **Colours slightly deepened** within the gold hue family from the frame's sampled golds to clear the 4.5:1 contrast floor; report both values above.
7. **The standing Balaji murti, triad, oval frame and leaf border are preserved exactly** — no retouching, recolouring or redrawing of any sacred iconography anywhere in the artwork.

## Sibling differentiation (R11)

| Design | Art style | Portrait frame | Watermark |
|---|---|---|---|
| **Balaji Murti (this)** | warm cream, continuous **gold leaf border** + corner chakra ornaments | ornate **deep-red ornate oval** (top-right) | **full standing murti** |
| `balaji` (devotional layout) | SVG border + namam tiles, shankha/chakra bands | none | namam tile |
| `balaji-namam` | stone temple pillars, teal border | ornate **circular frame on lotus pedestal** | Balaji face + crown |
| `sudarshana` | **dark charcoal** field, gold U-mark/conch/chakra border | arched temple frame | Sudarshana Chakra |

No two share artwork. This one is the only **full standing murti** watermark, the only deep-red ornate oval, and the only gold leaf border with chakra corners.

## Owner questions

1. **Confirm the name "Balaji Murti"** (title in all locales, catalogue row). Alternative: "Balaji Murti (Standing Venkateswara)".
2. **A higher-resolution source** — this source is ~104 dpi; the print copy is upscaled, not sharper. A ≥ 1500 px original would lift line quality; `npm run frames -- balaji-murti` after replacing it re-derives the print copy.
3. **A real test print** on a home inkjet (watermark legibility and band with the home-inkjet margin already applied).
4. The **OCR-ish emblem verification** and any **rights note for the generator artwork** can be folded into the same owner sign-off used for the other chitra frames.

## What I skipped or did not verify

- **No test print on an actual inkjet was made** — all print claims are from Chromium's PDF/proofs plus pixel-level inspection, which is what the repo's checks use.
- **The source artwork under the watermark is untouched by design**, but I did not validate the murti's iconographic fidelity to any standard reference — it is the owner's art, not redrawn.
- **Font availability** — the motif reuses the repo's `balaji` theme fonts (`--font-martel` head, `--font-hind` body), both already loaded by every verified render of this app; nothing new was introduced.
- **The gallery card's dark theme** — checked only the light card at ~200 px; the showcase/portfolio pages were not separately screenshot-audited.
- **`npm run build`** was not run in place (the running dev server would be serviced by it; the spec builds in a scratchpad copy). Type-check, lint, tests, fit and proofs are all green on the current tree instead.
- The `5.3 mm / 20 px` rule is honoured by uniform scale; nothing in this template relies on the printer's extended margin.
