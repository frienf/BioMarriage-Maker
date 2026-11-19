# Phase 1 triage — jagannath-soft (source image_f92b3fd0.jpg = reference/jagannath-soft.jpg)

## (a) Source geometry
- Real size 864×1232 px, ratio 0.701298, A4 ratio 0.707107, −0.82% (≈−5.3mm equivalent width shortfall) — within 1%, no crop needed.
- dpi at A4 width (210mm): 864 / 8.27in ≈ 104.6 dpi. To reach 1588 px wide requires 1.838× Lanczos upscale on the full frame — pre-authorised by brief R8. Upscaled, not sharper; gold lines will remain soft. The brief's 864×1232 px claim is exact.
- Outermost drawn-pixel bbox (paper threshold Δ>10 from 247,246,241) on the real file: x 23–841, y 24–1206 (margins 23/22/24/25 source px). The brief's R2 expectation of scale 0.96–0.98 is corrected: because the corner medallions sit ~23px inside the source edge, the largest uniform scale that still clears 20 CSS px is ≈1.82× (see §d). This is the file, not the brief, so the file wins.

## (b) R1–R13 confirmation / correction vs real file
- R1 confirmed with correction: border is TRIPLE, not double: outer thick gold (src x 27–31 at y=600, 188,152,89) + thin gold (x 39–40) + inner navy line (x 45–46, 20,23,42); chamfered 45° corners; 8-point corner medallions (gold mandala stars) sit OUTSIDE the border, one in each corner outside the chamfer. Field soft warm cream 246,245,240 (#F6F5F0).
- R2 correction: not a "modest shrink". Border/medallions do NOT run to the source edge — outermost art is inset 22–25 source px. Uniform upscale ≈1.82 keeps outermost ≥20 CSS px (§d). No stretch.
- R3 confirmed: gold line-art Jagannath face (round eyes, tilak, lotus crown, hands with chakra left / conch right) tight bbox src x 326–589, y 73–~275 (lowest hand pixels ~y 260–275). A short thin gold divider rule sits below at src x 348–515, y 307–308 — ART. Invocation must sit below it. Nothing prints over emblem/divider.
- R4 confirmed: chamfered (octagonal) gold frame top-right, pure-white interior (empty state). White core src x 605–768, y 103–338 (163×235); chamfer legs ≈18 src px (TL diagonal from (623,103) to (605,122)). Slot will be 'path'. Frame is triple gold lines; opening = inside of innermost line (to be pinned on print at 4×).
- R5 confirmed: large faint Jagannath face watermark centred, src x ~156–680, y ~300–921 (outer circle), darkest faint line ≈ (221,218,209) lum 216 at (395,837) — very faint. ART, kept. Ink legibility over it is a Phase 5 check; worst-case contrast still passes with dark brown ink.
- R6 confirmed: text box must clear innermost navy line + corner medallions. Innermost inner edges src: left x=47, right x=817, top y=48, bottom y=1184 (at mid-edges). Medallions at corners extend to x 23/841, y 24/1206 — governing outermost. Text clearance 8 CSS px inside the innermost line.
- R7 confirmed: generator sparkle IS present — small translucent white 4-point star over the BR diagonal gold band just above the BR medallion (BR 6× crop: star blanching the diagonal; BL mirror is clean). No baked text, no sample photo, no name bar, no plate. Sparkle box to be covered by mirrored BL; medallion itself is untouched.
- R8 confirmed: 104.6 dpi, 1.838× upscale available. Composite on 1588×2246 (or exact multiple), Lanczos + light unsharp, no generative redraw. Softness check at 200% in Phase 2.
- R9: hypotheses hold. Sampled paper #F6F5F0 (246,245,240); outer gold 188,152,89 (#BC9859); emblem gold mean 200,184,139 (#C8B88B — pale, cannot carry text; accent will be deepened within gold hue to ≥4.5:1, precedent jagannath-dark/aditya). Ink deep warm brown (repo #2B2116) vs paper ≈14.4:1.
- R10: motif 'jagannath' EXISTS in MOTIFS and DEV_THEMES (invocation ॥ जय जगन्नाथ ॥, invLang sa, layout classic, Martel/Hind, tileOpacity 0.11, no figure/twoPage). REUSE as-is; do not edit DEV_THEMES colours (chitra reads fonts+invocation only — jagannath-dark precedent). Grep for Record<Motif>/MOTIFS/DEV_THEMES: consumers are chitra.tsx, devotional.tsx, ornaments.tsx, deities.ts (MOTIF_DEITY already maps jagannath? No — jagannath has deities: [] with exception comment, same as mandir/dark), tests/catalog.test.ts, tests/chitra-frames.test.ts. No test requires a per-motif drawn ornament — no R10 stop.
- R11: viewed print copies jagannath (red-gold floral, filled ICON face, chariot-wheel watermark), jagannath-mandir (sandstone temple, carved stone face, elephant frieze, chariot wheel), jagannath-dark (charcoal field, Art-Deco border, chariot wheel). New soft-cream gold-LINE face + large FACE watermark + navy/gold chamfer border is materially different artwork. Proceed.
- R12: ADD rows at end of Chitra block (catalog) and end of CHITRA_FRAMES map. No replacements.
- R13: Strategy A preferred (box below frame bottom +16). Frame bottom (src ~338) will be governing; test A first with npm run fit at max load, fall to B only if A overflows.

## (c) Element inventory
- ART (never touch): emblem Jagannath face + hands; watermark face; gold/navy border lines; 4 corner medallions; photo-frame moulding; divider rule.
- BAKED TEXT: none. BAKED PHOTO: none. NAME BAR: none. PLATE: none.
- BAKED LOGO (remove): one generator sparkle over BR border diagonal. Medallion under sparkle reach is the diagonal band, not the medallion — mirror repair applies.
- WATERMARK: large faint face (ART, above).
- TEXTURE: flat cream paper with JPEG mottling; no parchment/edge burn.

## (d) Printable safe area, scale, clean text rectangle
- CSS sheet 794×1123 = 1588×2246/2, so 20 CSS px = 40 print px.
- Source outermost inset 23/22/24/25 src px. Largest uniform scale (continuous): height-limited ≈1.829 (top margin), width-limited ≈1.843. Candidate scale 1.82 gives scaled art 1572×2242, canvas offsets (8,2), outermost position ≈49.9 print px left, 45.7 top — i.e. 24.9/22.8 CSS px, right ≈24.7, bottom ≈24.5 — all ≥20 with 2.8+ CSS px buffer for Lanczos bleed. Final scale confirmed by scanning the actual print copy in Phase 2; if bleeding encroaches, drop to 1.80 (margins ~26–28 CSS px).
- Innermost border (§b R6) at scale 1.82, offset (8,2), CSS = (offset + src × s)/2: left ≈ (8+47×1.82)/2 ≈46.8, right ≈794−(8+817×1.82)/2 ≈44.7, top ≈ (2+48×1.82)/2 ≈44.7, bottom ≈1123−(2+1184×1.82)/2 ≈1084. So the clean field (inside innermost) is ≈CSS x 47–749, y 45–1078 before the 8px extra clearance: textbox insets ≈ left/top ≥55, right ≥53, bottom ≥53. Exact numbers pinned from print at 4× in Phase 3.

## (e) Duplicate comparison
- jagannath: red floral border, FILLED black/red face, cusped arch, chariot watermark. Different field (red), treatment (filled), opening (cusped), watermark.
- jagannath-mandir: brown stone pillars, stone relief, cusped arch, chariot wheel, elephant frieze. Different medium, no gold line, no face watermark.
- jagannath-dark: charcoal field, Art-Deco stepped border, medallion face, dotted chamfer frame, chariot wheel. Different field (dark), border style, watermark.
- jagannath-soft: cream field, chamfered navy+gold border with outside-corner medallions, fine GOLD LINE face, octagonal gold frame, large FACE watermark. Clearly distinct. Title/blurb must say "soft cream / gold line-art / large faint face" to differentiate.

## (f) Route & risks
- Route: Chitra (layout chitra, collection devotional, PRICE.standard 4900, locales ALL, pages 1, deities [] with exception comment like mandir/dark — Jagannath has no dedicated DeityId; MOTIF_DEITY has no jagannath entry, same exception).
- Risks: (i) 105 dpi softness — R8 pre-auth, check at 200%; (ii) sparkle seam over diagonal — feather/mask if needed, verify at 400%; (iii) watermark lines crossing text rows — darkest lum 216 still passes with #2B2116 ink (≈9:1 vs that line?) — verify per-row in Phase 5; (iv) white photo hairline — slot must cover innermost-line's soft edge, path traced exactly; (v) max-load fit — watermark covers whole centre, so insets cannot shrink into watermark to gain height; Strategy A top ≈ frame bottom will be low, watch for B need.

Gate: no stop triggered (not duplicate, sparkle removable, no R10 test condition, resolution/margin pre-authorised). Proceed to Phase 2 prep.
