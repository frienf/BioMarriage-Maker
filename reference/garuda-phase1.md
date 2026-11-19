# Garuda — Phase 1 triage

Source: `reference/garuda.jpg` (copy; original `Design Template/image_98002921.jpg`), 896 × 1200 px, ratio 0.7467 (A4 is 0.7071), **5.59 % off A4**, **108.4 dpi** across / **102.6 dpi** down at A4 size. Both fail the usual gates; R2/R8 pre-authorise the margin inset + Lanczos upscale to a 1588 × 2246 white canvas. No generative redraw anywhere.

## R1–R13 against the real file

- R1 ✓ warm cream field, continuous gold floral vine-and-lotus border on all four sides, plus a filled band behind the top vine and a thin inner gold rule (part of the art, kept).
- R2 ✓ art is full-bleed (outermost drawn pixel = source edge on every side; corners rgb ≈ (243,225,185) etc., not white). Uniform scale, centred, pure-white margin — largest scale s = 1508/896 = 1.6830 (0.9496 of A4-contain) → art 1508 × 2020, margins 40 print px L/R (20 CSS px) and 113 top/bottom (56.5 CSS px). Never stretched. Report final scale after prep.
- R3 ✓ circular gold frame centred near top; small golden 4-armed goddess (Lakshmi) seated on a lotus at the frame's top; four chains with four hanging temple bells flanking (two per side, inner bells higher). Sacred/auspicious — never touched, nothing prints over them. Header sits below the frame's lowest point.
- R4 ✓ near-perfect circular opening (cream interior = empty state, kept; covered fully under photo). Brief's approx. opening (x 380–520, y 120–260) is roughly right; exact rim to be measured on the print copy (Phase 3). Slot shape 'oval', equal w/h. Frame moulding is much larger than default (goddess + petal rim) — measure largest reach toward the text.
- R5 ✓ large faint line-drawn Garuda (eagle head, wings raised, seated) inside a multi-layered lotus mandala, centred. Darkest watermark pixel found ≈ rgb(225,217,198) vs field rgb(253,250,241). ART — never retouched; text over it, legibility checked in Phase 5.
- R6 ✓ border's innermost tips stay outside the thin inner gold rule; text box will sit inside that rule with ≥ 8 CSS px clearance (exact tips measured on the print copy).
- R7 ✓ four-point sparkle (translucent white star) over the bottom-right corner's scroll, roughly source x 790–885, y 1090–1200, sitting partly on the vine. Removal: feathered mirror of the bottom-left corner through a star-shaped mask built from the BL/BR pixel-diff connected components (annapurna precedent); border corner rebuilt beneath; verify at 400 %. No other non-art found: **no baked text, no sample photo, no name bar, no plate**.
- R8 ✓ 896 px ≈ 108 dpi and 5.6 % off A4 — both pre-authorised fixes apply: (a) uniform inset with pure white to the 20 CSS px rule; (b) upscale with Lanczos3 + light unsharp mask (sigma 0.5). Never generative. The result is **upscaled, not sharper** — will be stated in the report. If border/frame/watermark look soft or smeared at 200 %, stop and show the owner.
- R9 ✓ paper sampled ≈ **#FDFAF1** (field, not the brief's #F3EDDD — the file is brighter; sampling overrides the hypothesis). Ink: repo warm near-black **#2B2116** (15.1:1 vs paper). Rule: light gold of the border — decorative only (#B8964A-ish, no floor set). Accent: deep antique gold **#7A5A1E** (6.08:1 vs paper, in the frame's own hue family; sampled bright gold #CBAA5B is only 2.13:1, so it is darkened; both values reported). No hue outside the art introduced.
- R10 ✓ 'garuda' does **not** exist in MOTIFS (grep clean). No test requires a drawn ornament per motif (catalog/deities tests only require: dev templates carry a motif; invocations typeset; figures only when set; one twoPage). Existing Vaishnava motifs have suitable invocations and fonts: **narayan** (॥ ॐ नमो नारायणाय ॥, invLang sa, layout classic, Martel/Hind, no figure, no twoPage, tileOpacity 0.11). Garuda is Vishnu's vahana — this fits cleanly. **Decision: motif 'narayan', deities ['vishnu']** (MOTIF_DEITY.narayan = 'vishnu', which deities.test.ts expects). No new motif, no new font file, no new sacred ornament. (If the owner prefers ॥ ॐ गरुडाय नमः ॥, that needs a new 'garuda' motif + theme — flagged in the report questions.)
- R11 ✓ duplicate check (viewed every close match): **shankha-mandala** (centred circular frame + vine border + lotus mandala; golden-beige field, twin conches, no finial, petal rim, lotus-only watermark) and **shiva-ghanta** (centred arch, bells-and-crescents border, sunburst, third-eye finial) and **parvati** (vine border, oval top-right, crescent finial). None is materially the same: this art has an Lakshmi-on-lotus finial, a beaded/petal-rim circle, four hanging bells, a forward-facing floral-vine border (not bells), a Garuda-figure watermark (not a plain lotus), and a near-white cream field. Distinct. Title "Garuda" and blurb will say so. Not a stop condition.
- R12 ✓ will add TEMPLATES row at end of the chitra block (after shiva-ghanta) and CHITRA_FRAMES row at the end of the map; no existing row edited.
- R13 ✓ opening is centred top (unusual) — strategy A expected: text top = frame-group lowest point + 16 CSS px, header centres under the frame; strategy B (float spacer) only if fit fails on the maximum load; C (size 13, repo floor) only with fit evidence. Report outcome.

## Element inventory

ART (keep, never touch): floral vine border ×4 sides; filled band behind top vine + thin inner gold rule; circular beaded/petal-rim gold frame; Lakshmi-on-lotus finial; 4 chains + 4 bells; Garuda-in-mandala watermark; woven paper-grain texture (part of the art).

BAKED LOGO (paint out): translucent four-point sparkle, bottom-right over the corner scroll (BR ≈ x 790–885, y 1090–1200).

BAKED TEXT / BAKED PHOTO / NAME BAR / PLATE: none.

## Safe area & scale

A4 sheet 794 × 1123 CSS px (1588 × 2246 print px). White margin ≥ 20 CSS px every side. Scale (R2): s_max = min(1508/896, 2166/1200) = **1508/896 = 1.6830** (≈ 0.95 of contain).
Exact text rectangle to be measured Phase 3 from the print copy at 4× zoom.

## Route & risks

Route: **chitra** (frame image + one CHITRA_FRAMES row + one TEMPLATES row + motif decision). No new component/LayoutKind/TSX.

Risks: (1) centred top circle + hanging bells push text.top low (~350 CSS px), squeezing the two-column body — fit/overflow risk on the maximum load; (2) watermark under text — legibility check required; (3) sparkle is translucent, needs mask-based removal, verified at 400 %; (4) source is only ~108 dpi — upscaled, not sharper; (5) Lakshmi/bells/frame/watermark are sacred ART — any accidental touch is a failure; (6) narrow beside-set width is not relevant (no right-side slot) — header can be centre-aligned.

Gate: resolution/margin gates pre-authorised (R2, R8). No duplicate, sparkle removable by mirror+mask, motif resolves to an existing theme. Proceed to Phase 2, with the 200 % softness check before trusting the art.
