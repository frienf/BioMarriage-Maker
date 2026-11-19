# PHASE 0 Contract — balaji-murti chitra template

## Numeric rules honoured (from the repo spec, in my own words)

1. Source art is 864×1232 px (ratio 0.7013, 0.81% off A4, ~105 dpi). Scale uniformly only; never stretch. Reach A4 ratio by margin on a white 1588×2246 canvas. Outermost drawn pixel clears ≥20 CSS px (40 print px) from every sheet edge.
2. Slot = inside of the innermost gold rim of the deep-red oval opening, measured on the print copy at 4× zoom (2 print px = 1 CSS px).
3. Moulding = largest reach of the ornate rim toward the text (left and below the opening), measured at 4×. Drives slotSpacer and text.top.
4. Text box sides sit inside the innermost leaf-border tips, ≥8 CSS px clear of all ornaments.
5. Home-inkjet margin: ≥20 CSS px from every sheet edge, filled with pure white. No art within 20 px of the paper edge.
6. Colours sampled from the art. Accent ≥4.5:1 vs paper; ink ≥7:1 vs paper. No hue not present in the art.
7. Motif 'balaji' reused as-is from DEV_THEMES (invocation ॥ ॐ नमो वेंकटेशाय ॥, fonts from the theme). No hard-coded Georgia or unloaded fonts.
8. Strategy A (preferred): text.top below the oval frame bottom + 16 CSS px; header (invocation + kicker + name) centres under the top symbol group. SlotSpacer clears the oval if it reaches into the box.
9. Sparkle (bottom-right four-point logo) painted out via mirrored corner repair; verified clean at 400%. Balaji murti, top symbols, oval frame, leaf border: ART — never touched.
10. One CHITRA_FRAMES row (key 'balaji-murti', motif 'balaji', shape 'oval', no plate) + one TEMPLATES row (collection 'devotional', layout 'chitra', locales ALL, price standard, pages 1) added at end of Chitra block. No existing row/frame/component edited.
11. Print copy → assets/frames/balaji-murti.jpg (1588×2246); 600px preview → public/frames/balaji-murti.jpg. Nothing under public/ that is printable.
12. Slot geometry measured at 4× on the print copy, never estimated, never copied from another frame.

## Route
Chitra route: one prepare-frames.ts entry, one CHITRA_FRAMES row, one TEMPLATES row, no new component/LayoutKind/TSX.
