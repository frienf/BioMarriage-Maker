# Jagannath Dark — Phase 1 triage (jagannath-dark)

## (a) Source file facts
- `reference/jagannath-dark.jpg` — **864 × 1232 px**, 8-bit RGB JPEG, 7.89 MB, no EXIF orientation issues.
- Aspect ratio **0.7013** vs A4 0.7071 → **0.82 % off** (within the 1 % tolerance; A4 ratio reached by margin, never by stretch).
- **104.5 dpi** at A4 width (8.27 in). Only ~105 dpi — pre-authorised R8 upscale applies.
- Edges are uniformly flat dark (#292E2F-ish, max lum 55 in outer 2 px): **no backdrop/mockup, no edge artefacts, nothing to trim**. The whole page is the art boundary.

## (b) R1–R13 against the real file
- R1 confirmed — deep charcoal field (**#292E2F**, median of flat areas), geometric gold Art-Deco border, stepped corners, 8-pointed star at all four corners AND mid-sides. Star does not project past the border line band (max x ≈ 65–68 source).
- R2 confirmed — border runs to the source edge; plan: uniform scale **1.7454** (=(1588−80)/864), art 1508 × 2150 centred on pure white 1588 × 2246; **40 print px (20.0 CSS px) left/right, 48 print px (24.0 CSS px) top/bottom**. Never stretched. (Height is not the binding side; sides set the scale.)
- R3 confirmed — Jagannath face in thin gold linework inside a lotus/sunburst medallion, top-centre (≈ x 330–540, y 95–300 source). Sacred iconography: never retouched. Invocation sits below it.
- R4 confirmed — chamfered (octagonal) gold frame top-right with double gold lines + a fine **dotted bead** inner border; opening is a soft cool off-white panel (#E3E8E9-ish core, soft grey gradient at edges). The brief's **outer x 600–820 / opening x 615–805 is wrong**: the frame's left edge is at **x ≈ 500–505** (its left vertical with dotted border sits at x≈505–515), right edge x ≈ 735; panel ≈ x 520–725. Trust the file: measurements happen on the print copy. Slot shape: **path** (octagonal, chamfer legs visible) preferred over rect. The light panel is the empty state and is kept.
- R5 confirmed — large faint ratha-chakra-in-lotus watermark centred (≈ x 160–700, y 330–960 source). ART, kept. **Darkest watermark line ≈ #3E4041 (lum ≈ 63) vs paper #292E2F → only 1.32:1; text must NOT rely on watermark contrast — ink #F5F1E8 over it measures 9.25:1, fine.**
- R6 confirmed — text box will clear the innermost full-height gold line (left x 63–66, right x 798–801) and above the bottom line (y 1119–1128 / 1135–1136) by ≥ 8 CSS px. Corner staircases project further in (see d).
- R7 confirmed — generator sparkle (white 4-point logo) **bottom-right**, abs bbox ≈ **x 730–831, y 1106–1200**, over the corner star + border tail (overlaps the gold star's right/lower arms and the inner step). Mirror of the bottom-left corner (verified: dx = 0 is the best alignment, mean abs diff 3.1) restores the art cleanly. Bottom-left star matches the bottom-right at mirror position (864−70 ≈ 794 ✓). No other sparkle/logo anywhere (full-frame scan, bright low-saturation components: only the opening panel and this one sparkle). No baked text, no sample photo, no name bar, no plate.
- R8 confirmed — upscale ≈ **1.745×** (not 1.84× — the margin rule binds first). Lanczos + light unsharp (sigma 0.5), like the repo's other dark frames. **Result is upscaled, not sharper — will say so in the report.** Softness check at 200 % after prep is a stop-gate.
- R9 sampled (overrides hypotheses): paper **#292E2F**; ink candidate **#F5F1E8 → 12.21:1** vs paper; accent candidate **#E4CF98 → 8.96:1**; rule candidate **#C2A25A → 5.64:1** (#B8964A → 4.91:1, also fine); panel core ≈ #E3E8E9. All sampled hues are the art's own (warm golds, off-white, charcoal). **ink/accent ≥ 7:1 ✓.** Danger pair (#E4CF98 on a deep gold line #AF7E58 = 2.3:1) is irrelevant: the text box never sits on the thick gold lines (≥ 8 CSS px clearance + it's ~110–120 CSS px wide insets); body text only crosses the faint #3E4041 watermark (6.79:1 accent / 9.25:1 ink). Per-glyph verification on the max load is planned.
- R10 — motif **`jagannath` already exists** in MOTIFS and DEV_THEMES (invocation **॥ जय जगन्नाथ ॥**, invLang `sa`, layout `classic`, Martel/Hind pairing, tileOpacity 0.11, no figure, no twoPage). Reused as-is; DEV_THEMES colour fields are shared with the two light Jagannath frames and are **not** touched (chitra reads fonts + invocation only — same precedent as sudarshana/vaibhav-lakshmi). No test or type requires a per-motif drawn ornament (verified: chitra-frames.test.ts, catalog.test.ts, deities.test.ts, devotional-frame.test.ts, glyphs.test.ts). **No R10 stop triggered.**
- R11 — duplicate check vs `jagannath.jpg` (red floral scroll + colourful idol on cream) and `jagannath-mandir.jpg` (sandstone temple + elephant frieze): **clearly different artworks**. Title/blurb will distinguish (e.g. "Jagannath Dark" — dark geometric Art-Deco border, line-art medallion, chamfered portrait frame).
- R12 — rows will be **appended** at the end of the Chitra block (catalog.ts) and CHITRA_FRAMES map. No existing row edited.
- R13 — Strategy **A preferred** (box starts below frame bottom + 16 CSS px; header centres under the face; slot ends above the box, no spacer). Falls back to B then 13px floor only if `npm run fit` fails at max load — will report which was used.

## (c) Element inventory
ART (keep, never touch): Jagannath face medallion (top-centre); geometric Art-Deco gold border (all four sides, stepped corners, corner + mid-side 8-pointed stars, double hairlines + thick bars); chamfered octagonal photo frame with dotted bead border (top-right); chariot-wheel-in-lotus watermark (faint, centre); corner stars (4×) and mid-side stars (2×).
BAKED LOGO (remove): white 4-point generator sparkle, bottom-right (≈ x 730–831, y 1106–1200 source) — **only** non-art element.
BAKED TEXT / PHOTO / NAME BAR: **none**.
WATERMARK: chariot wheel (kept; see R5 legibility note — 1.32:1 vs paper, decorative only).

## (d) Printable safe area & clean text rectangle
- Sheet 1588 × 2246 print px = 794 × 1123 CSS px (2:1). Safety band = outer 40 px; nothing that matters may print there.
- After the R2 fit, the art occupies print px x 40–1548, y 48–2198 → CSS px x 20–774, y 24–1099. Pure white fills the rest (white on white print = clean edges).
- Border's inward reach (source px): straight sections line edge x ≈ 66 / 798 (left/right) and y ≈ 1119–1128 & 1135–1136 (bottom); top innermost hairline y ≈ 85–86. Corner staircases project further: x ≈ 84–85 (y 90–230 & y 1010–1100), x ≈ 124–133 (y 90–130 & y 1100–1140), x ≈ 204–233 (y 30–90 & y ≥ 1145); right side mirrors (739/730/631–660). Mid-side stars stay inside the line band.
- **Text box must clear the bottom-left/right corner staircases**: either bottom edge above source y ≈ 1100 (CSS ≈ 983), or left/right edges beyond source x ≈ 141 (CSS ≈ 143). Decision after measuring the print copy and running fit; both options keep the box ≥ 8 CSS px clear of the corner ornaments and ≥ 14 px above the bottom rule; left/right will clear the full-height line (x 66/798) with ≥ 40 px spare.
- Indicative box (to be confirmed on the print copy): left/right ≈ 116–145, top ≈ 330 (below frame + 16), bottom ≈ 975–993; width 504–562 CSS px, well above the 400 px test floor.
- Per spec: slot = inside of the innermost drawn line; box sides 14 px inside the border's inner edge (spec/repo win over the brief's 8 px on that point; brief's 8 px stands for ornament clearance).

## (e) Duplicate comparison
Not a duplicate of either Jagannath template (see R11). This is a third, clearly distinct artwork: near-black field, geometric gold Art-Deco border, gold line-art Jagannath medallion, chamfered portrait frame, faint wheel watermark.

## (f) Route & risks
Route: **Chitra** (`layout: 'chitra'`, ONE CHITRA_FRAMES row + ONE TEMPLATES row + prep entry; no new component/LayoutKind). Precedent rows for dark art: sudarshana, vaibhav-lakshmi.
Risks (worst first):
1. **Text contrast on dark** — mitigated: ink 12.21:1, accent 8.96:1, both ≥ 7:1; per-glyph check on the max load planned; labels (accent) over watermark = 6.79:1.
2. **Fit at max load** on a ~504–562 px wide box — `npm run fit` decides strategy A vs B vs size 13 (the repo's floor; permitted with evidence). If both A and B fail, size 13 only with fit evidence, else stop and report text-area numbers.
3. **Upscale softness** (≈1.75×) — check border/face lines at 200 %; stop and show owner if smeared.
4. **Sparkle removal seam** — flopped BL corner matches BR at dx=0 (mean diff 3.1); will use a star-shaped mask (farbeiter) so only the sparkle silhouette is pasted; verify at 400 %.
5. **Inter-column watermark legibility** — wheel lines ≈ #3E4041, 1.32:1 vs paper: decorative only, fine behind 9–12:1 text.
6. **Photo hairline** — slot path must cover the panel's soft inner shadow completely (bajrangbali/annapurna precedent); verify at 400 %.
Not stopping: art is not a duplicate; sparkle CAN be removed cleanly; R10 test condition NOT triggered.

Phase 2 gate: R2 and R8 are pre-authorised; proceed to PREP.
