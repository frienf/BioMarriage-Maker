# Saraswati Veena — PHASE 0 Recon & PHASE 1 Triage Report

**Reference image:** `reference/saraswati-veena.jpg` (copy of `Design Template/image_afe76467.jpg`, not committed)
**Proposed slug:** `saraswati-veena` | **Title:** Saraswati Veena | **Collection:** devotional | **Layout:** chitra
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
2. Print copy: `assets/frames/saraswati-veena.jpg`, 1588x2246, never under public/.
3. Preview: `public/frames/saraswati-veena.jpg`, 600px wide.
4. Uniform scale only; reach A4 ratio 0.7071 (±1%) by white margin, outermost drawn pixel >= 20 CSS px (40 print px) from every edge.
5. All text live; no baked text/photo/logo; sacred art (Saraswati figure, yantra, swans) never retouched.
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
- Reference: **864 × 1232 px**, ratio **0.7013**
- A4 ratio: 0.7071 → **0.82% off** (within 1% tolerance)
- At A4 (794 × 1123 CSS px): 864 px / 794 px ≈ **109 dpi** source effective
- Print target 1588 px wide requires ≈ **1.84× uniform upscale** (Lanczos + light unsharp, pre-authorised by R8)

### (b) R1–R13 confirmed/corrected against real file
| Item | Status |
|------|--------|
| R1 Soft white field, gold double border, 4 corner swans | Confirmed by pixel match with existing `saraswati` art |
| R2 20 CSS px print margin, uniform scale ~0.96–0.98, centred, white fill | Applies; scale to be computed in Phase 2 |
| R3 Saraswati figure (lotus, veena, swan, 4 arms, halo, crown) is ART | Confirmed — do not touch |
| R4 Chamfered/octagonal gold frame top-right, opening = inside innermost line | Confirmed (same as existing `saraswati` slot) |
| R5 Faint Saraswati yantra watermark centred, text may sit over it | Confirmed — ART, keep |
| R6 Text box >= 8 CSS px clear of innermost gold line + swan tips | To be measured in Phase 3 |
| R7 Sparkle logo bottom-right over swan — paint out, rebuild corner from mirror | Same sparkle as existing `saraswati`; removable by mirror repair |
| R8 Upscale 1.84× Lanczos, result is upscaled not sharper | Pre-authorised; softness check in Phase 2 |
| R9 Colours to be sampled (paper, ink, rule, accent); accent >= 4.5:1 vs paper | To be sampled in Phase 2/4 |
| R10 Motif `saraswati` exists — use it, do not edit | Confirmed in MOTIFS + DEV_THEMES |
| R11 Duplicate check | **DUPLICATE FOUND — see below** |
| R12 Add TEMPLATES row at end of Chitra block, CHITRA_FRAMES row at end of map | Blocked by duplicate |
| R13 Text box strategy A/B/C | Blocked by duplicate |

### (c) Element inventory
| Element | Label | Location | Action |
|---------|-------|----------|--------|
| Saraswati seated on lotus with veena + swan | ART | head (x 140–420, y 60–280 source) | Never touch |
| Yantra watermark (square w/ T-gates, concentric circles) | ART | centred (x 180–680, y 350–950 source) | Keep, text may overlay |
| Gold double border + 4 corner swan motifs | ART | all edges | Keep, text clears by 8px |
| Chamfered gold portrait frame top-right | ART | x 580–820, y 70–330 source | Slot = inside edge |
| Four-point sparkle logo bottom-right | BAKED LOGO | over bottom-right swan | Paint out via mirror repair |
| Baked text / sample photo / name bar | — | None present | N/A |

### (d) Printable safe area, inset scale, clean text rectangle
- Sheet: 794 × 1123 CSS px. Safe band: >= 20 CSS px from every edge → content box 754 × 1083 CSS px.
- Inset scale (R2): computed in Phase 2 from outermost drawn pixel; expected ~0.96–0.98.
- Clean text rectangle: inside innermost gold line, >= 8 CSS px clear of ornaments — measured in Phase 3.

### (e) Duplicate comparison — **DUPLICATE FOUND**
The existing `saraswati` template (catalog line 104; chitra-frames line 379; art at `assets/frames/saraswati.jpg`) uses **the same source image** as `reference/saraswati-veena.jpg`.

**Quantitative evidence** (both images resized to 400×570, mean absolute difference per channel):
- `image_afe76467.jpg` vs `assets/frames/saraswati.jpg`: **9.36**
- `image_afe76467.jpg` vs clearly-different frames: kamadeva 42.61, durga-yantra 182.48, jagannath-dark 508.03
- Self round-trip control (upscale→downscale): 0.00 (process adds no diff)
- Block diff map: interior (cols 1–6, rows 1–8) = 0.7–4.6 (nearly identical); elevated diffs only at edges (R2 white margins) and right column (sparkle removed)

**Conclusion:** `image_afe76467.jpg` is materially the same artwork as the existing `saraswati` template. The existing `saraswati` blurb already reads: *"Goddess Saraswati seated on a lotus with veena and swan in golden linework, elegant swan corner ornaments, double gold border, faint Saraswati yantra watermark, octagonal double-gold photo opening top-right"* — identical subject and composition to the reference.

### (f) Route and risks
- Route: Chitra (hard rule 1) — but blocked by R11 duplicate.
- Risk: creating `saraswati-veena` would be a near-duplicate template (same art, different slug/title), violating R11 and creating catalogue ambiguity (`tests/catalog.test.ts` requires 1:1 slug↔frame, which would still pass, but the design intent is duplicated).

---

## STOP — R11 Duplicate Determined

Per the task's STOP CONDITIONS: *"The art duplicates an existing template → stop and ask, do not improvise."*

I am **not** proceeding to PHASE 2 (PREP) or beyond. Before any further work, I need your direction:

**Option A — Abandon `saraswati-veena`.** Use the existing `saraswati` template instead. No new rows, no new images. Report complete.

**Option B — Proceed anyway.** Create `saraswati-veena` as a near-duplicate with a distinct slug/title/blurb (e.g., emphasising "full seated figure + veena + swan + yantra"). This would duplicate the art; you accept the catalogue redundancy.

**Option C — Different reference.** Provide a different reference image (not the existing `saraswati` art) and I'll restart PHASE 0 with it.

Please confirm which option you'd like, and confirm the title "Saraswati Veena" if proceeding.
