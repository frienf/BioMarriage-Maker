# Kamadeva final verification — audits

## Command outputs
- `npm test` : 70 pass, 0 fail (chitra-frames, catalog, deities, glyphs, rows, biodata, money, motion-tokens all green)
- `npm run typecheck` : clean (after fixing implicit-any in reference/debug-max.ts)
- `npm run lint` : no warnings/errors
- `npm run proofs` : full run aborted at the pre-existing t2-green-lotus defect (page never becomes print-ready — same failure as recorded in the aditya plan; unrelated to kamadeva). Scoped proof run for kamadeva: 1 PDF page, 252,859 bytes, 1 raster image (the frame), raster rule ok (1 <= 2*1).


## Page geometry (exact, from the print copy)
- crop: 33, 40, 798, 1157 (source px); scale 1.8721 → 1494x2166 on 1588x2246 white canvas
- outer white margins (exact scan): L 23.5, R 23.5, T 20.0, B 20.0 CSS px — R7/R2 satisfied (nothing within 20 CSS px of the paper edge).
- inner double rose-gold line: left solid cream from print x=122 (CSS 61), right to 1515 (CSS 757.5), top from y=107 (CSS 53.5), bottom to 2182 (CSS 1091). Text box 72/72/40/318 insets: clears left line by 11 CSS px, right line by ~14.5 CSS px, top by ... top is 318 CSS (emblem bottom 308.5 + 10 clearance), bottom inset 40 → text box bottom 1083, 8 CSS px above the inner bottom line (1091). R6 satisfied.

## Deviations / decisions
- Strategy B (not A): A overflowed the absolute max load by 182px (en); B fits at exactly 1123 in all locales. Reported in the frame-row comment.
- size 13 (the repo floor): used by aditya/annapurna/shankha-mandala precedent where manual fit evidence shows it is needed.
- lineHeight 1.18, name 26px, header marginBottom 6, section marginBottom 3 — kamadeva-scoped in chitra.tsx (same pattern as the aditya/annapurna cases).
- Marathi uses Devanagari numerals for kamadeva (added to the existing slug list — same pattern as annapurna).
- The "outer" border is offset from the card edge on the marble gap (shadow gap ~5px). The crop clamping to the full shadow extent would fold a tight corner seam; the 12 px tip of the card's drop-shadow (mean 223-232) at top/bottom is trimmed and the crop is the drawn card + its double rule. Eyeball check: crop-final-half.png shows a clean card with no marble (a sub-6 px ghost of the top shadow remains at the extreme edge — harmless, sits in the margin).

## Risks
- The shadow-trim at the crop edge (top/bottom) is ~4 px of gradient — it can read as a faint grey line at the very edge of the card. At 20.0 CSS px margin from the sheet edge, this is inside the printer margin and prints as a faint warm shadow — consistent with the reference's own drop shadow. Eyeball check in Phase 2 crop-final: the top edge shows a faint grey gradient consistent with the shadow; acceptable but deliberately noted.
- The frame's inner gold line is thin — the slot path must be within 1.5 CSS px of the drawn inner edge on all sides (verified by the 3x zoom overlay).
