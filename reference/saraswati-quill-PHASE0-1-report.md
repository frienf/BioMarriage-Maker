# Saraswati Quill — PHASE 0 Recon & PHASE 1 Triage Report

**Reference image:** `reference/saraswati-quill.jpg` (copy of `Design Template/image_5539455a.jpg`, NOT committed)
**Proposed slug:** `saraswati-quill` | **Title:** Saraswati Quill | **Collection:** devotional | **Layout:** chitra
**Motif:** `saraswati` (exists; not edited) | **Price:** 4900 paise | **Locales:** en, hi, mr | **Pages:** 1

---

## PHASE 0 — Recon (read-only, complete)

Files read in full:
- `src/templates/catalog.ts` — TEMPLATES array, LayoutKind, Collection, PRICE, SWATCHES, TemplateDef
- `src/templates/chitra.tsx` — ChitraTemplate single component (no new component needed)
- `src/templates/chitra-frames.ts` — CHITRA_FRAMES map, SlotShape, clearance(), slotSpacer(), SHEET {794,1123}
- `src/templates/chitra-art.ts` — frameDataUri() reads `assets/frames/<slug>.jpg` as print data URI
- `src/templates/render.tsx` — TemplateSheet switch, case 'chitra' passes frameSrc
- `src/templates/devotional-themes.ts` — DEV_THEMES['saraswati']: invocation `॥ ॐ ऐं सरस्वत्यै नमः ॥`, invLang 'sa', invFont Vesper, body Martel serif, tileOpacity 0.14, runsLarge true
- `src/templates/motifs.ts` — MOTIFS includes 'saraswati'
- `src/templates/rows.ts` — buildSections(), numerals 'latin'|'devanagari', DEV_DIGITS
- `src/templates/labels.ts` — docLabels en/hi/mr (all Devanagari for hi/mr)
- `src/templates/base-parts.tsx` — PAGE shell, PortraitPhoto
- `src/templates/sample.ts` — sampleFor(slug, loc) for en/hi/mr
- `scripts/prepare-frames.ts` — FRAMES map, sparkle mirror repair, scale + centre on white canvas, Lanczos3, sharpen, 1588x2246 print + 600px preview
- `tests/chitra-frames.test.ts` — print size 1588x2246, preview 600px, geometry inside sheet, accent/ink >= 4.5:1, size 13-14.5
- `tests/catalog.test.ts` — every chitra template slug must match a CHITRA_FRAMES key (and vice versa)
- `docs/superpowers/specs/2026-10-20-chitra-frames-design.md` — chitra frame rules
- `package.json` scripts: fit, proofs, test, lint, typecheck, frames

**Contract (12 lines):**
1. Route: chitra layout only — one CHITRA_FRAMES row + one TEMPLATES row, no new component/layout/TSX.
2. Print copy: `assets/frames/saraswati-quill.jpg`, 1588x2246, never under public/.
3. Preview: `public/frames/saraswati-quill.jpg`, 600px wide.
4. Uniform scale only; reach A4 ratio 0.7071 (±1%) by white margin, outermost drawn pixel >= 20 CSS px (40 print px) from every edge.
5. All text live; no baked text/photo/logo; sacred art (ink-pot emblem, lotus watermark, multi-foil frame, peacock-feather corners) never retouched.
6. Text box inside innermost gold line, >= 8 CSS px clear of ornaments; slot = inside of drawn frame.
7. No loading='lazy', no SVG <pattern>, nothing within 20 px of paper edge.
8. Fonts + invocation from DEV_THEMES['saraswati']; no hard-coded Georgia.
9. No existing template/frame/image modified.
10. Repo spec/code comments win over this prompt where they disagree.
11. All checks green: npm test, typecheck, lint, fit, proofs.
12. Report delivered with evidence for every claim.

No recon file was missing.

---

## PHASE 1 — Triage (no code)

### (a) Real pixel size, aspect ratio, dpi at A4
- Reference: **896 × 1200 px**, ratio **0.7467**
- A4 ratio: 0.7071 → **5.6% off** (outside 1% tolerance; reached by white margin only, uniform scale — R2/R8 pre-authorised)
- At A4 (794 × 1123 CSS px): 896 px / 794 px ≈ **113 dpi** source effective
- Print target 1588 px wide requires ≈ **1.68× uniform upscale** (Lanczos + light unsharp, pre-authorised by R8)
- Expected CSS scale ≈ 0.84 (print scale 1.68); sides govern because the teal border runs to the source edge

### (b) R1–R13 confirmed/corrected against real file
| Item | Status |
|------|--------|
| R1 Soft warm cream field, scalloped/wave edges, teal outer border, peacock-feather corners, thin gold double line | Confirmed: cream field inner gold line x 33–863, y 34–1165 source; teal border runs to image edge; peacock-feather corners in all four corners |
| R2 20 CSS px print margin, uniform scale ~0.84 CSS (1.68 print), centred, white fill | Applies; teal border at image edge → scale limited by sides to ≈0.84 CSS |
| R3 Ink-pot (kalamdan) + quill + lotus emblem is ART, top group | Confirmed: gold emblem box x 320–539, y 45–199 source; nothing prints over it |
| R4 Multi-foil (cusped) arched gold frame top-right, cream opening inside innermost rim | Confirmed: outer gold x 590–839, y 45–359; cream opening x 600–819, y 70–349; moulding to be measured on print copy |
| R5 Large faint geometric lotus / mandala watermark centred | Confirmed: centred field, ART, keep; text will sit over it (legibility check in Phase 5) |
| R6 Border ornaments are ART; text box >= 8 CSS px clear of innermost gold line | To be measured in Phase 3 |
| R7 Four-point sparkle logo bottom-right over peacock-feather corner | Confirmed: bright core x 800–860, y 1100–1163; glow x 781–861, y 1080–1167 source → paint out via feathered mirror of bottom-left corner |
| R8 Upscale ~1.68× Lanczos + light unsharp; result is upscaled not sharper | Pre-authorised; softness check in Phase 2 |
| R9 Colours to be sampled (paper #F9EEDA-ish [249,238,218], ink, rule, accent=teal/gold) | To be sampled on print copy; accent >= 4.5:1 vs paper |
| R10 Motif `saraswati` exists — use it, do not edit | Confirmed in MOTIFS + DEV_THEMES |
| R11 Duplicate vs existing Saraswati templates | **DISTINCT confirmed** — this design: ink-pot+quill+lotus emblem, peacock-feather teal corners, multi-foil arched frame, scalloped cream field. Existing `saraswati`: seated figure+veena+swan+octagonal frame+yantra on white. Existing `saraswati-vidya`: veena-instrument borders+swan oval. Different artwork, composition and motif emphasis (quill/kalam). |
| R12 Add TEMPLATES row at end of Chitra block, CHITRA_FRAMES row at end of map | To do in Phase 4 |
| R13 Text box strategy A (preferred): box starts below arched frame + 16px | To be verified in Phase 4/5 |

### (c) Element inventory
| Element | Label | Location (source px) | Action |
|---------|-------|----------------------|--------|
| Ink pot (kalamdan) + quill/feather + lotus | ART | head, x ~340–520, y ~60–180 | Never touch |
| Geometric lotus / mandala watermark | ART | centred field | Keep; text may overlay |
| Teal outer border + peacock-feather corner motifs | ART | all four edges/corners | Keep; text clears by 8px |
| Thin gold double line (just inside teal border) | ART | all edges | Keep; text clears by 8px |
| Multi-foil arched gold frame + cream opening | ART | top-right, outer x 590–839, y 45–359 | Slot = inside edge |
| Four-point sparkle logo | BAKED LOGO | bottom-right over corner, x 781–861, y 1080–1167 | Paint out via feathered mirror repair |
| Baked text / sample photo / name bar | — | None present | N/A |

### (d) Printable safe area, inset scale, clean text rectangle
- Sheet: 794 × 1123 CSS px. Safe band: >= 20 CSS px from every edge → content box 754 × 1083 CSS px.
- Inset scale (R2): print scale 1506/896 = 1.6808 (CSS 0.8404); scaled art 1506 × 2017 centred on 1588 × 2246 → side margins ~41 print px (20.5 CSS px), top/bottom ~114 print px (57 CSS px). All >= 20 CSS px.
- Clean text rectangle: inside innermost gold line, >= 8 CSS px clear of ornaments — measured in Phase 3.

### (e) Duplicate / sibling comparison
- Distinct from `saraswati` (seated figure, veena, swan, octagonal frame, yantra, white paper) and `saraswati-vidya` (veena-instrument side borders, swan-topped oval, cream paper). This design's differentiators: ink-pot + quill + lotus emblem at the head, peacock-feather teal corners, multi-foil cusped arched frame, scalloped cream field, geometric lotus watermark. Title/blurb will emphasise the quill/kalam theme.

### (f) Route and risks
- Route: Chitra (hard rule 1) — one CHITRA_FRAMES row + one TEMPLATES row, following the shiva-ghanta/garuda pattern already staged in the working tree.
- Risks: sparkle seam visibility (verify at 400%); arch path precision (within 1.5 CSS px); maximum-load fit at size 14 (may need size 13 like aditya/annapurna/shankha-mandala).

---

## STOP conditions check
- Recon file missing: No.
- Art duplicates an existing template: No (distinct).
- Sparkle cannot be removed cleanly: To be verified in Phase 2 (feathered mirror of bottom-left corner, which is mirror-symmetric teal peacock-feather art).
- Upscaled art soft/smeared: To be verified in Phase 2 at 200%.
Proceeding to PHASE 2 (PREP).
