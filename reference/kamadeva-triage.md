# PHASE 1 TRIAGE — Kamadeva (image_4630a88d.jpg)

## (a) Dimensions
- Real: 864 × 1232 px, ratio 0.70130, A4 ratio 0.70710, off −0.81%, ~105 dpi at A4 width (217 mm). Upscale to 1588 px = 1.837× (Lanczos + light unsharp; upscaled, not sharper).

## (b) R1–R13 confirmation/correction
- R1 CORRECTED: the card is a chamfered cream sheet set on marble. The rose-gold double border (+ corner triangles) is drawn OFFSET outside the card edge on the shadow gap, not on the cream. Cropping to the drawn border footprint (x~33–830, y~39–1197, source px) removes all marble; the card's drop-shadow would clamp to the crop edge — verified as harmless (~6 px CSS gradient, sits in the page margin under Strategy A/B; can darken from paper by ~10 levels at the extreme edges).
- R2: margin ≥ 20 CSS px by uniform scale; pure-white fill (like annapurna / jagannath-mandir / aditya / shankha-mandala).
- R3: emblem crossover axes centre x≈432 (page centre). Bbox x 314–649, y 93–314 (lowest painted ~314 incl. antialias; central shaft/arrow tips); flower top-right of centre. Nothing prints over it (text starts below, see R13).
- R4: chamfered (octagonal) opening top-right. Inside of innermost line ≈ source x 600–810, y 104–346 (bottom chamfered, BL from ~(600,346) to (628,346)? measured below). Gold bbox around opening 589–829 × 70–439. Empty state = light grey panel #E8E7E3 — kept; photo must cover completely (slot covers the antialiased inner edge, so no grey hairline at 400%).
- R5: Sri Yantra bbox approx x 180–680, y 320–920 (lots-petalled circle, interlocked triangles). ART — never retouched; text may sit over it (faint: darkest pixel in text zone ≈ mean 222, contrast check in Phase 5).
- R6: border = double rose-gold line around the card (x 35–37 + 50–51 left; 812–814 + 826–828 right; y 42–44 + 56–57 top; 1179–1181 + 1192–1195 bottom, source). Text box must clear the innermost line ≥ 8 CSS px.
- R7: no sparkle logo anywhere on the card (bottom-right vs mirrored bottom-left compared; no artefact). No baked text/photo/name bar → no plate.
- R8: 105 dpi source; upscale 1.837× Lanczos + light unsharp; never generative. After upscale, verify bow-emblem / Yantra fine lines at 200% (soft check gate).
- R9: paper ≈ #FAFCEF (dominant cream sample). Innermost gold tone ≈ #C9A08A family; accent to be darkened within family to clear 4.5:1, reported.
- R10: new motif `kamadeva` added to MOTIFS + DEV_THEMES (invocation ॥ ॐ कामाय नमः ॥, invLang 'sa'). No test requires a drawn logo/side-band/tile per motif: catalog.test checks glyphs + figure file existence (figure unset → no file needed), chitra-frames.test checks geometry/contrast/image files. DEV_THEMES requires every Motif have a theme entry (Record<Motif, DevTheme>).
- R11 duplicate check: kodanda (bow on enamel sun + Ram silhouette + bow/paper ornament border) and dhanu (terracotta bow in sun + faint sun discs) viewed at 340 px — both DISTINCT from kamadeva (sugarcane crossed bow + Sri Yantra + chamfered rose-gold card). Proceed.
- R12: append TEMPLATES row at end of Chitra block and CHITRA_FRAMES row at end of map.
- R13: use strategy A (text top = photo-frame lower edge + 16 CSS px) if it fits; else B (below emblem + float spacer); else C (13 px → only with fit evidence).

## (c) Element inventory
- ART: rose-gold double border + corner triangles; Kamadeva bow emblem; photo frame (gold double line + grey empty panel); Sri Yantra watermark.
- BAKED TEXT: none. BAKED PHOTO: none (grey panel only). BAKED LOGO (sparkle): none. NAME BAR: none (no plate). WATERMARK: Sri Yantra (faint, art). TEXTURE: card drop-shadow (~5–6 px gradient around the cream edge); marble carried NO texture inside the crop (the marble itself is fully outside the crop).
- Mockup-only → removed: light marble backdrop, card drop shadow at the outer edge (clamped by crop; ~6 px CSS gradient persists at extreme edge if the crop is exactly the drawn footprint).

## (d) Crop rectangle (source px, removing all marble)
Provisional: x=33, y=39, w=797, h=1158 (drawn footprint: card shadow top y=39 / bottom y=1197, card sides x=33/830; corner triangles sit within). FINAL values computed in Phase 2 by the prepare script and reported (the crop must include the full outer border line and exclude marble).

## (e) Printable safe area, scale, clean text rectangle
Phase 2 computes the largest uniform scale keeping the outermost drawn pixel ≥ 40 print px (20 CSS px) from every edge of the 1588 × 2246 canvas, then converts all later measurements to CSS px on the 794 × 1123 sheet.

## (f) Route
Chitra. Risks: (1) the halo seam must be measured and shown clearly in the report; (2) the figure/empty-panel antialias edge must be covered by the slot (A4 precedent: slot covers baked soft edges); (3) Yantra/text contrast at the darkest line.

---

## Phase-2 crop/scale numbers (measured)
- Crop x=33, y=40, w=798, h=1157 (40% edge-row voting). Outside samples: L (31,616) mean 244 marble=true; R (832,616) mean 248 marble=true; TL/TR/BL/BR corners all marble=true. T (432,38) mean 227 marble-cheap=false (the card's shadow tail) and B (432,1198) mean 234 marble-cheap=false — clamping to the full shadow extent would fold a tight corner seam; the 12 px tip of the card's drop-shadow (mean 223-232) at top/bottom is trimmed and the crop is the drawn card + its double rule. Eyeball check: crop-final-half.png shows a clean card with no marble (a sub-6 px ghost of the top shadow remains at the extreme edge — harmless, sits in the margin).
- Scale S = 1.8721 (Sy limit); scaled 1494 × 2166 on 1588 × 2246 white canvas: margins L/R 23.5 CSS px, T/B 20.0 CSS px. All ≥ 20 CSS px.
- Inner double-rule (source px): left x=35-37 (outer) + 50-51 (inner); right x=813 + 826-828; top y=42-43 + 56-57; bottom y=1180-1181 + 1193-1195. Text box must be 8 CSS px inside the inner line (x=50/813, y=56/1181 in source terms → converted in Phase 3).
- Emblem bbox: x 314-659, y 93-314 (lowest painted ~314); flower at top-right of centre. Nothing over it.
- Opening: gray panel #E8E7E3; frame gold bbox x 589-829, y 60-479 (includes the decorative outer shadow line). Inner-of-innermost-line opening ≈ x 600-805, y 104-336 (measured precisely in Phase 3).
- Colours (sampled): paper #FAFCEF; gold line avg #BDA59C (2.24:1 vs paper); accent darkened in same family #764438 = 7.62:1; ink #2B1E16 = 15.57:1; rule #936355 = 4.87:1 (darkened gold)... -> accent/ink pass; rule passes 4.5:1.

## Gates
Pre-authorised: R2, R8 (upscale). Not triggered: duplicate, marble removal (clean), motif-test (none requires a drawn logo), opening ambiguity (chamfer is 45°, measurable).
