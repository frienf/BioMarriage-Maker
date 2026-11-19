# Shiva Ghanta - Progress

## Phase 0: RECON (DONE)
- Reference: 896×1200, ratio 0.7467 (+5.6% off A4), ~108 dpi at A4, sRGB JPEG
- Saved copy: ./reference/shiva-ghanta.jpg (outside public/)
- Confirmed: continuous bell+crescent border all 4 sides; arched frame+crescent+third-eye emblem top; hanging bells on chains both sides; faint sunburst watermark centered; 4-point sparkle logo at BR corner over border (source x≈800-878, y≈1080-1182)
- No baked text/photo/name bar; sunburst + border + emblem are ART
- Source dims: 896×1200

## Phase 1: TRIAGE (DONE)
- Motif decision: 'mahadev' reused as-is (R10 first choice); invocation from DEV_THEMES = ॥ हर हर महादेव ॥ (fonts eczar/hind, no new font files) — invocation wording flagged for owner confirmation in report
- Sparkle repair region: source x 800-878, y 1080-1182 (mirror of intact bottom-left corner)
- Strategy: A (text below frame); dome path = measured polyline (ellipse fit deviates ~3.9 CSS px, over the 1.5px overlay tolerance)

## Phase 2: PREP (DONE)
- [x] shiva-ghanta entry added to prepare-frames.ts; `npm run frames -- shiva-ghanta` run
- [x] Print copy 1588×2246 → assets/frames/shiva-ghanta.jpg (outside public/); preview 600×849 → public/frames/shiva-ghanta.jpg
- [x] Scale 1506/896 uniform on pure white; margins pure white (verified); sparkle removal + BR-corner rebuild verified clean; sharpen: true (upscaled, not sharper — state in report)

## Phase 3: MEASURE (DONE)
Measured on print copy (2 print px = 1 CSS px), verified by 4 crops (apex-4x, bar-2x, chains, lower zones):
- Opening: dome apex print y≈334 (CSS y 167); dome widens to full 354 print px at print y≈492 (CSS ≈246); straight sides print x 616/972 (CSS 308/486, w 178) down to bar top edge print y≈790 (CSS 395). Slot = x 308, y 167, w 178, h 228, path = measured polyline (44 L-segments, <0.1 CSS px sagitta).
- Frame band reaches: sides CSS 290/504 (18px past opening); bottom bar print y≈790-829 (CSS 395-414.5, reach 19.5); sides+band ~18 CSS px thick; bar corners chamfered. moulding 24 (bottom reach 19.5 + buffer; crown reach upward NOT counted).
- Inner rules: left continuous print x 158-163 (inner face CSS ~82); right print x 1424-1430 (inner face CSS ~712, continuous 899/1201+302/1201 sampled rows); bottom continuous print y ~1998-2006 (inner face CSS ~999)
- Bells: lowest bell bottoms print y≈746 (CSS ~373); NO bells below the bar — text zone holds only 1-2px-wide sunburst rays (lum ~218-243)
- text.top 435 = slot bottom 395 + clearance 40 (moulding 24 + 16) → spacer null (strategy A)
- Text box: left/right 90 (8/10px side clearance), top 435, bottom 132 (~9px above bottom rule). 612×556 px — ≥400 both ✓
- Colours: paper #FAEFDA (avg; clean #FDF2DC), accent #6B1F1F (10.01:1), rule #8A6A35 (4.39:1), ink #221300 (15.87:1)

## Phase 4: ROWS (DONE)
- [x] CHITRA_FRAMES row appended after saraswati-vidya (comment style = house rows)
- [x] TEMPLATES row appended at end of Chitra block (slug shiva-ghanta, title 'Shiva Ghanta', devotional, mahadev, deities ['shiva'], standard 4900, ALL docLocales, pages 1, blurb as specced)

## Phase 5: VERIFY (in progress)
- [x] chitra-frames.test.ts 24/24 pass; catalog/devotional-frame/artwork-alignment/deities/glyphs/messages 39/39 pass
- [x] typecheck pass; lint pass (no warnings)
- [x] Render matrix (en/hi/mr × 60-char-name max × 3 photo aspects + sample/photo): reference/shiva-ghanta-matrix/*.png — Devanagari + English names wrap cleanly, photos cover-crop into the arch, no clipping/overlap
- [!] Dev-server incident: a stale 3000 dev server (started 14:05, this repo) and my 3005 server clobbered the shared .next cache → hanuman 404 + aditya 404/timeout (vendor-chunks/zod.js, next-font-manifest.json missing). Recovered: stopped both, deleted disposable .next, started ONE fresh server on :3000. .next is gitignored build output.
- [x] npm run fit — all 192 pages OK; shiva-ghanta/en,hi,mr = 1123px; "Every template fits a full biodata on its page."
- [x] npm run proofs — 74/74 PDFs incl. proofs/shiva-ghanta.pdf (522,007 bytes)

## Phase 6: OVERLAY AND ITERATE (DONE — 1 pass)
- [x] Geometry overlay: red slot path hugs the drawn arch inner edge (~1–2 CSS px); text top line clears the bar by ~20px (reference/shiva-ghanta-overlay.png, -arch-crop.png)
- [x] vs-reference at 50% via Phase 2 transform: all art coincides, no doubling (reference/shiva-ghanta-vs-reference.png); 0/5 loops used
- [x] Rendered print-media sheet exactly 794×1123 (reference/shiva-ghanta-rendered.png)

## Phase 7: REPORT (DONE)
- [x] docs/shiva-ghanta-report.md — full evidence + open questions (name confirm; invocation ॥ हर हर महादेव ॥ vs ॐ नमः शिवाय; higher-res source; corner rebuild sign-off; real inkjet+laser test print)
