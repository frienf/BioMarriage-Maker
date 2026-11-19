# Phase 0 Contract — Saraswati Hamsa (chitra route)

**Route:** Chitra — one `CHITRA_FRAMES` row keyed `saraswati-hamsa`, one `TEMPLATES` row. No new component, no LayoutKind, no per-template TSX.

**Source:** `Design Template/image_728e3066.jpg`, 864 × 1232 px, sRGB, ratio 0.7013 (0.82% off A4 0.7071, within 1%). Copy saved at `reference/saraswati-hamsa.jpg` (outside public/, NOT committed).

**Art:** cream field, gold floral scroll border all four sides, circular gold lotus-petal photo frame near top topped with Om+quill, central faint swan/hamsa lotus mandala watermark, small four-point sparkle baked in bottom-right over the border (to paint out).

**Route rules (R1–R13, in my words):**
1. Chitra route only; no new component/LayoutKind/TSX; one TEMPLATES row at end of Chitra block, one CHITRA_FRAMES row at end of that map.
2. Uniform scale only; A4 ratio reached by margin; print copy ≥ 1588 px wide (1588 × 2246), outermost drawn pixel ≥ 20 CSS px (40 print px) from every sheet edge, new margin pure white. Report final scale.
3. All text live; paint out baked name/sample/logo; Om+quill, circular frame, swan mandala, floral border are ART — never retouch.
4. Print copy → `assets/frames/saraswati-hamsa.jpg`; 600 px preview → `public/frames/saraswati-hamsa.jpg`.
5. Geometry measured on print copy at 4× zoom (2 print px = 1 CSS px), never estimated or copied from another frame.
6. Text box inside innermost border tips, ≥ 8 CSS px clear of ornaments; photo opening = inside innermost gold rim; nothing within 20 px of paper edge.
7. No `loading="lazy"`, no SVG `<pattern>`.
8. Fonts + invocation from DEV_THEmes `saraswati` motif; never hard-code Georgia or unloaded font.
9. Don't touch any other template's row/frame/component.
10. Repo spec/code wins over this prompt where they disagree.

**Numeric rules:**
- Sheet 794 × 1123 CSS px; print canvas 1588 × 2246 (2 print px = 1 CSS px).
- Safe margin: ≥ 20 CSS px (= 40 print px) from every sheet edge for outermost drawn pixel.
- Text box clears innermost border tips by ≥ 8 CSS px on all four sides.
- accent ≥ 4.5:1 vs paper; ink ≥ 7:1 vs paper.
- Size between 13 and 14.5 px; size 13 only if `npm run fit` shows it's needed.
- Motif `saraswati` from DEV_THEMES: head var(--font-vesper), body var(--font-martel), invocation `॥ ॐ ऐं सरस्वत्यै नमः ॥`, invLang `sa`, tileOpacity 0.14, runsLarge true.

**Deliverables:** prepare-frames.ts entry + print/preview copies, CHITRA_FRAMES row, TEMPLATES row, localized blurb (en/hi/mr), Phase 5 matrix, Phase 7 report.
