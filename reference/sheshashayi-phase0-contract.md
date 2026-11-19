# Phase 0 Contract — Sheshashayi Chitra Frame

1. Route: chitra — one frame image (assets/frames/sheshashayi.jpg), one CHITRA_FRAMES row, one TEMPLATES row, motif 'narayan'; no new component, no new LayoutKind, no per-template TSX file.
2. Source: Design Template/image_f627742.jpg (896×1200, aspect 0.7467, +5.6% off A4 0.7071, ~108 dpi); extend canvas with sampled white to A4 ratio (±1%), upscale uniformly to 1588×2246 (Lanczos + light unsharp); never stretch.
3. Print copy at assets/frames/sheshashayi.jpg (never public/); 600px preview at public/frames/sheshashayi.jpg.
4. All text live; sparkle painted out via mirror repair + border rebuild; no baked text/photo/logo/plate; invocation is live text from DEV_THEMES.
5. Geometry measured on print copy at 4× zoom, image px → CSS px (÷2); text box inside drawn inner border, ≥8 CSS px clear of ornaments; slot = inside of drawn oval rim.
6. Colours sampled from art (paper/accent/rule/ink); accent ≥4.5:1 and ink ≥7:1 vs paper; no colours not present in the art (no Vishnu blue).
7. Motif 'narayan': invocation ॥ ॐ नमो नारायणाय ॥, invLang 'sa', fonts Martel heading / Hind body (balaji pairing).
8. Strategy A: text box starts below oval snake tail + 16px; invocation/kicker/name centre under naga emblem; no float spacer unless A fails npm run fit on maximum load.
9. Outermost drawn pixel ≥20 CSS px from each sheet edge; nothing within 20px of paper edge; no loading='lazy'; no SVG <pattern>.
10. Do not modify any other template's row, frame image, or component; adding sheshashayi must not change any other output.
11. Repo spec/code comments win over this prompt where they disagree; report any such disagreement.
12. Definition of done: all phases complete, tests/fit/proofs/lint/typecheck green, oval opening within 1.5 CSS px, sparkle gone, report delivered with evidence.
