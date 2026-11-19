# Phase 0 Contract — Balaji Namam chitra frame

Route: Chitra (layout 'chitra'), ONE new TEMPLATES row + ONE new CHITRA_FRAMES row keyed `balaji-namam`, no new component, no LayoutKind change, no per-template TSX. Motif `balaji` (exists; do not edit). Collection devotional, price standard (4900), locales en/hi/mr, pages 1.

## Numeric rules I will honour (repo spec, in my own words)

- Sheet is fixed 794 x 1123 CSS px (A4 at 96dpi). Print copy is 1588 x 2246 px (exact 2:1 CSS:print ratio, >=1588px wide, upscaled not sharper).
- Never stretch art. Reach A4 ratio 0.7071 (tol 1%) by uniform scale + margin only; fill new margin with pure white; centre the art. Outermost drawn pixel must clear >=20 CSS px (40 print px) from every sheet edge. Expect scale ~0.94-0.96 of sheet width; report final scale.
- Print copy -> assets/frames/balaji-namam.jpg (outside public/); 600px preview -> public/frames/balaji-namam.jpg. Never public/ for the print copy.
- Geometry measured on print copy at 4x zoom (image px), converted to CSS px by / (1588/794 = 2). Never estimate, never copy from another frame.
- Text box inside innermost pillar edge, >=8 CSS px clear of ornaments both sides. Photo opening = inside of innermost gold rim. Shape 'oval' unless inner edge is significantly non-elliptical (then 'path').
- No loading='lazy'. No SVG <pattern>. Nothing within 20px of paper edge. Fonts/invocation from DEV_THEMES['balaji'] (never hard-code Georgia or unloaded font).
- Accent >=4.5:1 vs paper; ink >=7:1 vs paper (and >=4.5 vs darkest watermark pixel under text per glyph). Sample colours from art; do not introduce hues not in the art.
- Size 13 only if repo spec permits and fit evidence shows it is needed; otherwise stop and report.
- Do not touch any other template's row/frame/component. Blurb clean (no dev notes/TODOs).
- Where repo spec/code comments disagree with this prompt, repo wins; report the deviation.

## ART (never retouch): temple pillars + cornices + gold side motifs + teal outer border (R1/R6); Shankha–Namam–Chakra triad top-centre (R3); ornate gold circular frame + kirti-mukha + lotus pedestal top-right (R4); Balaji face + crown + flanking shankha/chakra watermark centred (R5).
## BAKED LOGO (remove): four-point sparkle bottom-right over pillar base; rebuild pillar base from mirrored opposite side (R7); verify clean at 400%.
## No baked text / sample photo / name bar -> no plate.