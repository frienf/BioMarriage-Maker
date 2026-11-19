# Jagannath Dark — measurements (print copy 1588×2246; 2 print px = 1 CSS px)

## Mapping
- Print = source × 1.7454 (1508/864), offset (40, 48). Art bbox print x 40–1547, y 48–2197
  → margins 20.0 CSS px L/R, 24.0 CSS px T/B. Zero non-white pixels in the outer 40 px band.
- Finazz: scale 1.7454 = (1588−80)/864; side margins bind (20.0 CSS px), not the height.

## Photo opening (measured on the print copy)
- Panel bright (lum>180): x 1050–1326, y 289–678. Soft gradient ramp extends ~2 print px
  beyond on each side (shadow >70 at x 1047–1049 etc.), under the gold line.
- Chamfers (panel corner legs, 45°): TL top-edge end (1088,289)→side (1050,326);
  TR (1290,289)→(1327,326); BL side (1050,638)→bottom (1089,678);
  BR side (1327,638)→bottom (1288,678). Legs ≈ 38–40 print px (19–20 CSS px).
- Slot bbox (covers the gradient up to the gold line's inner face, per the annapurna
  precedent): print x 1047–1329, y 286–680 → CSS x 523.5, y 143, w 141, h 197.
- Slot path (CSS px, relative to slot top-left):
  `M 20.5 0 L 121.5 0 L 141 20 L 141 176 L 120.5 197 L 21 197 L 0 176 L 0 20 Z`
- Frame outer edges (gold): left 1025, right 1351, top 263, bottom 702.
  Moulding = max reach past opening: left 25 print px (12.5 CSS), right 25 (12.5),
  top 26 (13), bottom 24 (12) → **moulding 13**.

## Medallion (Jagannath face)
- Source medallion ≈ x 330–540, y 95–300 → print/CSS bottom ≈ y 286 CSS, centre x ≈ 399.5 CSS.
- Text box top is below it (no overlap); header centres under the face.

## Border / text box
- Inner full-height gold lines: source x 63–66 / 798–801 → CSS x 75–78 / 716–719
  → insets 14 px inside would be left 89, right 92.
- Corner staircases: verticals at source x 83–85 / 779–781 → CSS 92–94 / 700–702,
  spanning source y 991–1100 → CSS y 889–984 (bottom) and 229–318 (top).
  Lower steps reach source x 133 / 731 at source y 1100–1140 → CSS y 984–1019.
  Mid-side stars stay inside source x ≤ 68 (CSS 79).
- Bottom inner line: source y 1119–1128 → CSS 1000.5 (top edge).
- Chosen box (strategy A): top 369, right 103, bottom 147, left 103.
  - top = slot bottom (340) + moulding (13) + 16 = 369 → slotSpacer null (no spacer).
  - left/right 103 clear the staircase vertical (94.2) by 8.8 CSS px and the full-height
    line (75) by 28 CSS px.
  - bottom edge at CSS y 976: 8 CSS px above the staircase vertical's lower end
    (984) and 24.5 above the bottom inner line (1000.5).
  - Box = 588 × 607 CSS px; clears the 400 px width/height floors.

## Colours (sampled from the art)
- paper #292E2F (median of flat dark field); ack: ink #F5F1E8 (12.21:1 vs paper),
  accent #E4CF98 (8.96:1), rule #C2A25A (5.64:1). Test floor 4.5:1 ✓, brief ≥7:1 for
  ink/accent ✓. Darkest watermark line ≈ #3E4041 → accent 6.79:1, ink 9.25:1 over it.

## Sparkle repair
- Ellipse mask over abs (763–839, 1143–1205) source; mirrored BL corner pasted through
  it only. Verified at 400 %: corner star and border continuous, no white trace.
  Everything else in the file is byte-identical to the source (mask-scoped paste).

## Softness (R8 stop check)
- Medallion linework and border hairlines at 200 % are crisp, no smearing.
  Result is upscaled (1.745×), not sharper — reported as such.
