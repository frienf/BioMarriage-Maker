# Parvati — PHASE 0 Recon & PHASE 1 Triage Report

**Reference image:** `reference/parvati.jpg` (copy of `Design Template/image_cdc55465.jpg`, not committed)
**Proposed slug:** `parvati` | **Title:** Parvati | **Collection:** devotional | **Layout:** chitra
**Motif:** `parvati` (NEW — does not exist; must be added per R10) | **Price:** 4900 paise | **Locales:** en, hi, mr | **Pages:** 1

---

## PHASE 0 — Recon (read-only, complete)

Files read in full (all present, none missing):
- `src/templates/catalog.ts`, `chitra.tsx`, `chitra-frames.ts`, `chitra-art.ts`, `render.tsx`, `devotional-themes.ts`, `motifs.ts`, `rows.ts`, `labels.ts`, `base-parts.tsx`, `sample.ts`
- `scripts/prepare-frames.ts`, `tests/chitra-frames.test.ts`, `tests/catalog.test.ts`, `tests/deities.test.ts`, `tests/devotional-frame.test.ts`
- `docs/superpowers/specs/2026-10-20-chitra-frames-design.md`
- `package.json` scripts: fit, proofs, test, lint, typecheck, frames

**Contract (12 lines):**
1. Route: chitra layout only — one CHITRA_FRAMES row + one TEMPLATES row + new motif 'parvati', no new component/layout/TSX.
2. Print copy: `assets/frames/parvati.jpg`, 1588×2246, never under public/.
3. Preview: `public/frames/parvati.jpg`, 600px wide.
4. Uniform scale only; reach A4 ratio 0.7071 (±1%) by white margin; outermost drawn pixel ≥ 20 CSS px (40 print px) from every edge.
5. All text live; no baked text/photo/logo; sacred art (Parvati figure, Sri Yantra, floral border) never retouched.
6. Text box inside innermost maroon rule, ≥ 8 CSS px clear of ornaments; slot = inside of drawn oval rim.
7. No loading='lazy', no SVG <pattern>, nothing within 20 px of paper edge.
8. Fonts + invocation from DEV_THEMES['parvati']; no hard-coded Georgia; no invented sacred symbols/text.
9. No existing template/frame/image/component modified.
10. Repo spec/code comments win over this prompt where they disagree.
11. All checks green: npm test, typecheck, lint, fit, proofs.
12. Report delivered with evidence for every claim.

No recon file was missing.

---

## PHASE 1 — Triage (no code)

### (a) Real pixel size, aspect ratio, dpi at A4
- Reference: **896 × 1200 px**, ratio **0.7467**, **5.60% off A4** (0.7071) — wider than A4
- At A4 width (794 CSS px): 896 px / 794 px ≈ **113 dpi** source effective
- Print target 1588 px wide requires ≈ **1.77× uniform upscale** (Lanczos + light unsharp, pre-authorised by R8)
- Since source is wider than A4 ratio, the white margin will be on top/bottom to reach A4 ratio

### (b) R1–R13 confirmed/corrected
| Item | Status |
|------|--------|
| R1 Warm cream/ivory field, gold floral border, maroon inner rule | To be confirmed by sampling in Phase 2 |
| R2 20 CSS px print margin, uniform scale ~0.94–0.96, centred, white fill | To be computed in Phase 2 |
| R3 Parvati figure (crescent moon, crown, abhaya hand, lotus) is ART | Confirmed — do not touch |
| R4 Oval gold frame topped with lotus+crescent, top-right, slot='oval' | Confirmed — measure in Phase 3 |
| R5 Faint Sri Yantra in multi-layered lotus watermark, centred | Confirmed — ART, keep |
| R6 Text box ≥ 8 CSS px clear of innermost maroon rule | To be measured in Phase 3 |
| R7 Sparkle logo bottom-right over floral border — paint out via mirror | Same pattern as existing frames |
| R8 Upscale 1.77× Lanczos, result is upscaled not sharper | Pre-authorised; softness check in Phase 2 |
| R9 Colours to be sampled; accent ≥ 4.5:1 vs paper | To be sampled in Phase 2/4 |
| R10 Motif 'parvati' does NOT exist — must be added | Decision below |
| R11 Duplicate check | CLEAR (see below) |
| R12 Add TEMPLATES row at end of Chitra block, CHITRA_FRAMES row at end of map | Proceed |
| R13 Text box strategy A preferred | To be verified in Phase 5 |

### (c) Element inventory
| Element | Label | Location | Action |
|---------|-------|----------|--------|
| Parvati figure (crescent moon, crown, abhaya, lotus) | ART | head (x 300–520, y 60–250 source) | Never touch |
| Sri Yantra in multi-layered lotus watermark | ART | centred (x 180–720, y 380–950 source) | Keep, text may overlay |
| Gold floral vine-and-lotus border + maroon inner rule | ART | all four sides | Keep, text clears by 8px |
| Oval gold frame topped with lotus+crescent | ART | top right (x 600–820, y 70–340 source) | Slot = inside rim |
| Four-point sparkle logo bottom-right | BAKED LOGO | over floral border | Paint out via mirror repair |
| Baked text / sample photo / name bar | — | None present | N/A |

### (d) Printable safe area, inset scale, clean text rectangle
- Sheet: 794 × 1123 CSS px. Safe band: ≥ 20 CSS px from every edge → content box 754 × 1083 CSS px.
- Inset scale (R2): computed in Phase 2 from outermost drawn pixel; expected ~0.94–0.96.
- Clean text rectangle: inside innermost maroon rule, ≥ 8 CSS px clear of ornaments — measured in Phase 3.

### (e) Duplicate comparison — CLEAR
Reference vs existing frames (mean abs diff per channel, 400×570):
- durga-trishul 234.27, durga-yantra 164.51, annapurna 150.77, saraswati 86.21, kamadeva 80.10, aditya 80.56, surya 72.76
- All >> 9 (identical-image baseline from previous session). **Not a duplicate.** R11 clear.

### (f) Motif decision (R10) — ADD NEW MOTIF 'parvati'
'parvati' does not exist in MOTIFS, DEV_THEMES, or deities.ts. Per R10:
- invocation: `॥ ॐ पार्वत्यै नमः ॥` (owner to confirm; alternative `॥ ॐ गौर्यै नमः ॥`)
- invLang: `sa`
- layout: `classic`
- fonts: reuse durga's classical pairing — head `var(--font-rozha), ${SERIF}`, body `var(--font-martel), ${SERIF}` (no new font file)
- tileOpacity: ~0.11 (within 0.10–0.12 band)
- no figure, no twoPage
- Deity entry needed in deities.ts: id 'parvati', labels en/hi/mr, aliases ['gauri','umai','himani','shakti'], order 16, MOTIF_DEITY 'parvati':'parvati'

### (g) Route and risks
- Route: Chitra (hard rule 1) — clear.
- Risks: new motif requires touching deities.ts, motifs.ts, devotional-themes.ts (cascading test implications); aspect 5.6% off A4 needs top/bottom white margin; floral border runs to edge so fillColour must be pure white (not corner-colour).

---

## Ready for PHASE 2 (PREP)

All PHASE 0/1 gates passed: no missing files, no duplicate, R10 motif path resolved (add 'parvati'), R11 clear. Proceeding to PHASE 2: extend `scripts/prepare-frames.ts` with a `parvati` entry, generate the print and preview copies, then sample colours and measure geometry.
