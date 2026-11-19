# Phase 1 Triage — Saraswati Hamsa

## (a) Real source metrics
- Size: 864 × 1232 px, sRGB, no profile, depth 8
- Ratio: 0.7013 (864/1232); A4 = 0.7071; **0.82% off A4** (within 1% tolerance ✓)
- DPI at A4: ~104–105 dpi (brief said ~105 dpi ✓)
- Upscale to 1588 px wide requires ≈ 1.84× uniform (pre-authorised by R8)

## (b) R1–R13 confirmed / corrected vs real file
- R1 cream field + continuous gold floral scroll border on all 4 sides: CONFIRMED
- R2 border runs to ALL source edges (top/left/right/bottom all gold/tan) → pure-white margin, uniform scale only, never stretch: CONFIRMED. Scale ≈ 1508/864 (1.7454) → 1508×2151 art on 1588×2246 canvas = 20 CSS px sides, ~24 CSS px top/bottom
- R3 circular gold frame with lotus-petal rim centred near top; Om+quill on apex: CONFIRMED (Om+quill overlap circle apex ~y157 source). Sacred art untouched
- R4 circular opening INSIDE innermost gold rim: brief said ~x360-500 y100-240 (140px). MEASURED: centre ≈ (432,240) source, diameter ≈ 164 source px (x≈350-514, y≈157-323). Brief was approximate; measurement overrides
- R5 large faint swan (hamsa) lotus mandala watermark centre of page: CONFIRMED (art, keep, text over it → legibility check)
- R6 floral border all four sides; text box clears innermost tips by ≥8 CSS px: CONFIRMED
- R7 small four-point sparkle logo bottom-right over border: CONFIRMED at source x≈788-836, y≈1156-1206 (glow). Paint out via feathered mirror of BL corner
- R8 864px→1588px ≈1.84× Lanczos+light unsharp, upscaled-not-sharper: pre-authorised ✓
- R9 paper ≈ #FDFEF8 ([252,251,245]); gold/accent ≈ [214-223,200-208,173-175] (muted, will darken within hue); ink dark brown
- R10 motif 'saraswati' exists in DEV_THEMES (head var(--font-vesper), body var(--font-martel), invocation ॥ ॐ ऐं सरस्वत्यै नमः ॥, invLang sa, tileOpacity 0.14, runsLarge true): CONFIRMED, do not edit
- R11 distinct from saraswati / saraswati-quill / saraswati-vidya / saraswati-pustak: CONFIRMED (circular frame + Om+quill apex + central swan-hamsa mandala + full floral scroll border; none of the siblings have this combination)
- R12 add TEMPLATES row at end of Chitra block + CHITRA_FRAMES row at end of map: PLANNED
- R13 text box strategy A (start below lowest point of circular frame + 16px): PLANNED; fallback B/C if fit fails

## (c) Element inventory
- ART: gold floral scroll border (all 4 sides), circular gold frame + lotus-petal rim, Om+quill (apex), swan/hamsa lotus mandala watermark
- BAKED LOGO: four-point sparkle bottom-right over border (to paint out, R7)
- No baked text, no baked photo, no name bar → no plate needed

## (d) Printable safe area & inset scale
- Sheet 794 × 1123 CSS px; print canvas 1588 × 2246 (2 print px = 1 CSS px)
- Outermost drawn pixel ≥ 20 CSS px (=40 print px) from every sheet edge
- Scale 1508/864 → side margin 40 print px = 20 CSS px; top/bottom 47.5 print px ≈ 23.7 CSS px
- Clean text rectangle bounded by floral border innermost tips + 8 CSS px, and below circular frame

## (e) Sibling differentiation
- saraswati: seated figure + veena, swan corner ornaments, OCTAGONAL frame, yantra on WHITE — different
- saraswati-quill: scalloped edges, teal peacock-feather corners, ink-pot+quill head, multi-foil ARCH top-right — different
- saraswati-vidya: veena-instrument side borders, swan-crowned OVAL top-right, seated figure watermark — different
- saraswati-pustak: open book + lotuses head, RECTANGULAR rose-gold frame — different
- New saraswati-hamsa: CIRCULAR lotus-petal frame + OM+QUILL apex + CENTRAL swan-hamsa mandala + FULL floral scroll border on cream — clearly distinct; blurb names hamsa/swan theme

## (f) Route & risks
- Route: Chitra (one TEMPLATES row, one CHITRA_FRAMES row, no new component/LayoutKind/TSX)
- Risks: moulding value (Om+quill above, petal rim below) must be measured on print copy; sparkle removal must be clean at 400%; strategy A fit on max load; text must clear circular frame and Om+quill
