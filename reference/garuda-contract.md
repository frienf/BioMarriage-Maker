# Garuda — Phase 0 contract (≤12 lines)

1. Route: Chitra. The reference becomes one frame image + ONE CHITRA_FRAMES row + ONE TEMPLATES row (layout 'chitra') + the R10 motif decision; no new component, LayoutKind or TSX.
2. No stretch. A4 ratio (0.7071 ±1%) by margin only; any scaling uniform; print copy ≥1588px wide, on a 1588×2246 pure white canvas.
3. Print copy: assets/frames/garuda.jpg (never public/). Preview: public/frames/garuda.jpg (600px).
4. All text live. Only the small goddess, hanging bells, circular frame, Garuda watermark and floral border are art — never retouched/recoloured/covered. Sparkle (R7) is the only paint-out.
5. Geometry measured on the print copy at 4× zoom (2 print px = 1 CSS px on the 794×1123 sheet). Never copied from another frame.
6. Text box inside the innermost tips of the floral border with ≥8 CSS px clearance; faint watermark may sit behind text. Opening = INSIDE of the drawn rim.
7. Margin ≥20 CSS px (40 print px) every side; art centred on white; scale reported, never stretched.
8. Fonts + invocation from a DEV_THEMES motif only; no new font files; nothing prints over the goddess/bells.
9. No loading='lazy', no SVG <pattern>, nothing within 20px of the paper edge matters.
10. Row added at END of TEMPLATES chitra block and END of CHITRA_FRAMES; no existing row edited. Title/blurb distinguish it; slug 'garuda'.
11. DocLocales en/hi/mr, pages 1, PRICE.standard, collection 'devotional'; all three checks green (fit, proofs, tests, lint, typecheck).
12. Repo wins where repo and prompt disagree; deviations reported. 5 overlay loops max. Stop conditions honoured (no improvising past a gate).
