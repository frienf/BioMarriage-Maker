# Garuda — Phase 3 measurement table (print copy 1588×2246; 2 print px = 1 CSS px on 794×1123)

Evidence = drawn edge measured; all zooms nearest-neighbour at 8–16× with px grid.

| item | print px (x, y, w, h) | CSS px | evidence |
|---|---|---|---|
| circular opening (inside innermost gold rim) | x 645–947, y 366–668 (cover area) | x 322.5, y 183, w 151, h 151, centre (398, 258.5) | inner face of line2 (dark stroke 358–362 + bright 363–365 top; dark 668–671 + bright 672–673 bottom; dark 628–632 + bright 634 left; dark 950–954 + bright 952–955 right); opening = gradient region up to the antialias |
| full reach of frame group toward text (faint petal tips) | outermost faint scallop tips y ≤ 732 at x≈792; strong ring bottom y 726–728 | lowest point y = 366 CSS px (faint) | below-ring crop y 712–752; values 234–250 gray scallops to y≈732 |
| frame group moulding (opening bottom → group outer bottom) | 668 → 732 = 64 print px | 32 CSS px | opening bottom (line2 dark 668) to faint tip 732, column x=794 |
| innermost tips of floral border — left | vine tips x ≤ 165; rule (gold) x 176–183 | tips 82.5; rule face 91.5 | edge-left crops at 6–8×, rows y 600–820; rule scan x 176–183 |
| — right | vine tips x ≥ 1423 (visual); rule x 1407–1414 | tips 711.5; rule face 703.5–707 | right scan: continuous rule at 1408–1411 (220,210,175 / 170,158,120 / 189,173,137) |
| — top | vine tips y ≤ 234; band rule y 243–252 | tips 117; band rule 121.5–126 | edge-top crops y 120–306 |
| — bottom | vine tips never above rule; corner scrolls: x ≤ 420 (L, y ≥ 2020), x ≥ 1180 (R, y ≥ 2020), x ≥ 1440 (R, y ≥ 1706); rule y 1993–2001 | rule top 996.5 | bottom scans + crops; corners rise above rule only where the box never reaches (box bottom 1976 < 2020; box right 1388 < 1440) |
| lowest point of the circular frame group | y = 732 print px (faint tip; strong ring 726–728) | 366 CSS px | see above |
| strategy A text box | top 382, left 100, right 100, bottom 135 | box 594 × 606, left 100 | = frame group lowest point 366 + 16 clearance; sides 8+ CSS px inside rule's inner face and 17+ CSS px inside vine tips; bottom 1976 print = 988 CSS, 17 print px (8.5 CSS px) above rule top |
| strategy B (not needed) | — | — | only if A fails `npm run fit` on the maximum load |

Slot: `{ x: 322.5, y: 183, w: 151, h: 151, shape: 'oval' }` — a near-perfect circle (measured 302 × 301 print px, 0.3 % off; residual is measurement tolerance); 151 px CSS square covers the gradient fully (no cream hairline at 400 %) without touching the bright gold line (top 363–365 / left 634 / right 952–955 / bottom 672–673 stay visible).

Moulding: 32 (drives slotSpacer; for strategy A the spacer is null: slot bottom 334 + moulding 32 + 16 = 382 = text.top, so the float bails out as intended).
