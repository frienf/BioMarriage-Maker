# Durga Simha — Phase 0 contract and Phase 1 triage

## Phase 0 contract (the rules I will honour)

1. Route: Chitra only. One prepared frame image + one `CHITRA_FRAMES` row + one `TEMPLATES` row (`layout: 'chitra'`); no new component, layout kind or TSX.
2. Print copy `assets/frames/durga-simha.jpg` 1588×2246, outside `public/`; 600 px preview `public/frames/durga-simha.jpg`.
3. Uniform scale only; A4 0.7071 ±1%; outermost drawn pixel ≥20 CSS px from every sheet edge; new margin pure white.
4. Text box ≥8 CSS px inside the border's innermost gold line on all four sides; photo slot = inside of the drawn frame's innermost gold rim; slot path within 1.5 CSS px of the drawn edge.
5. All text live. Paint out only the generator sparkle; Trishul-lotus, ornate arch frame, Durga-on-lion and the border/pillars are untouchable art.
6. No `loading="lazy"`, no SVG `<pattern>`; fonts and invocation from `DEV_THEMES.durga`; the `durga` motif is not edited.
7. `accent` ≥4.5:1 and `ink` ≥7:1 on `paper`, sampled from the art and darkened only inside its own hue family.
8. Body ≥13 px; strategy A → B → C; `npm run fit` must read 1123 on the maximum load in en/hi/mr.
9. Rows appended at the end of the Chitra block and the `CHITRA_FRAMES` map; no other row, frame or component changes.
10. Tests: `tests/chitra-frames.test.ts`, `tests/catalog.test.ts`, `npm run fit`, `npm run proofs`, lint, typecheck.

## Phase 1 triage

**(a) Source.** 864 × 1232 px, ratio 0.70130; A4 0.70711 → **−0.82 %** (inside 1 %). 104.5 dpi at A4; the print copy is 1588 px wide (192 dpi).

**(b) R1–R13 against the real file.**
- R1 confirmed: warm cream field, rich maroon border with continuous gold rope/bead band, short gold pillars bottom-left and bottom-right.
- R2 confirmed: the border runs to the source edge on all four sides (corners are maroon, no white). Inset scale computed below.
- R3 confirmed but larger/lower than the brief: Trishul + two lotuses occupy source x 334–529, y 101–341 (brief said x 280–480, y 50–220). Untouched.
- R4 confirmed but larger/lower: ornate multi-foil arch outer x 572–788, y 78–376; opening x 606.5–754.5, y 120.5–333.5. Path shape.
- R5 confirmed: faint Durga-on-lion line drawing lower right, about x 508–771, y 842–1164. Untouched.
- R6 confirmed: border innermost gold line at source x 61 / 802, y 67 / 1167.
- R7 confirmed: a translucent white four-point sparkle over the bottom-right pillar base and border, core about x 784–831, y 1152–1202. Removed by a feathered mirror of the bottom-left corner.
- R8 acknowledged: 864 px is 104.5 dpi; the copy is upscaled 1.7454× with Lanczos + light unsharp. **Upscaled, not sharper.**
- R9 colours: paper #FFF9E3-class cream (sampled 253,246,224); gold rule sampled; accent/ink darkened to clear contrast (below).
- R10 `durga` motif used; not edited.
- R11 distinct from `durga-trishul` (maroon field, torn edge, oval frame), `durga-yantra` (charcoal Art-Deco panels, chamfered frame) and devotional `durga` (red hibiscus). Differentiated by the cream field + maroon temple border + Trishul-with-lotuses + multi-foil arch + Durga-on-lion.
- R12 rows appended; no existing row touched.
- R13 strategy A (below).

**(c) Inventory.** ART: maroon/gold border, bottom pillars, Trishul-lotus group, ornate arch frame, Durga-on-lion watermark, cream paper texture. BAKED LOGO: the four-point sparkle (removed). BAKED TEXT / PHOTO / NAME BAR / PLATE: none. TEXTURE: faint paper mottle (art, kept).

**(d) Printable safe area.** Scale s = 1508/864 = **1.74537** (0.9496 of full bleed). Art 1508 × 2150 centred on 1588 × 2246 → margins 40 print px (20.0 CSS px) L/R and 48 print px (24.0 CSS px) T/B; pure white. Clean text rectangle (border inner line − 8 CSS px): x 81.2–712.1, y 90.5–1033.6. The bottom pillars intrude to source x 93 / 772, so the side insets must clear those instead.

**(e) Siblings.** `durga-trishul`, `durga-yantra` and `durga` viewed; no material duplication. This design is the only cream-field / maroon-temple-border / multi-foil-arch / lion-vahana Durga page.

**(f) Route and risks.** Chitra route. Risks: (1) the star halo is broad — a feathered mirror must cover it without a visible patch; (2) the bottom pillars and the watermark constrain the lower text box; (3) 104.5 dpi source is soft after upscale; (4) strategy A must still fit the maximum load.
