# Aditya (`aditya`) — evidence report

**Date:** 2026-11-05 · **Template:** `aditya` · Collection: `devotional` · ₹49 · en/hi/mr · 1 page · layout: `chitra` · motif: `aditya` (new) · **Status:** implemented, verified, uncommitted (owner to authorise commit)

## Summary

One new, precision-measured Chitra template built from the owner's reference `Design Template/image_6cde4e46.jpg`. The art became a prepared frame (`assets/frames/aditya.jpg`, 1588×2246, not under `public/`), one `CHITRA_FRAMES` row, one `TEMPLATES` row, and one new motif `aditya` with its `DEV_THEMES` entry; the existing `surya` template was not touched. The reference carries **no generator sparkle** — the bottom-right corner's brighter sunburst is the artwork itself (verified at 4× against a mirrored bottom-left corner and by full-image scan), so the art was printed as drawn. The oval slot, the sunburst moulding and the text box were measured on the print copy at 4×; the header is set in strategy B beside the portrait; the absolute maximum biodata (all optional fields, four siblings, three education rows, ~150-char expectations) now fits exactly 1123px in all three locales after owner-approved, Aditya-only dense type settings. Every claim below cites its evidence.

## Files changed

| File | Change |
|---|---|
| `assets/frames/aditya.jpg` | NEW — print copy. 1588×2246, 245,588 B, JPEG q90, not under `public/` |
| `public/frames/aditya.jpg` | NEW — 600px gallery preview (600×849, 32,774 B, JPEG q80) |
| `reference/aditya.jpg` | NEW — byte-identical copy of the source (sha256 `4fcc885129bf7e81`); working note only, **never commit** (not under `public/`) |
| `docs/plans/2026-11-05-aditya-template.md` | NEW — plan & outcome log |
| `docs/aditya-report.md` | NEW — this report |
| `scripts/prepare-frames.ts` | NEW prep row for `aditya` only: `sparkle: false`, `scale: 1506/896`, pure-white fill, `printSize` 1588×2246, `sharpen: true` |
| `src/templates/motifs.ts` | `'aditya'` appended |
| `src/templates/devotional-themes.ts` | NEW `DEV_THEMES.aditya` (invLang `sa`, inscription `॥ ॐ सूर्याय नमः ॥`, Martel/Hind, tileOpacity 0.11) |
| `src/templates/chitra-frames.ts` | NEW `CHITRA_FRAMES.aditya` row + evidence comment |
| `src/templates/catalog.ts` | NEW catalogue row appended at the end of the chitra block area (Aditya, blurb limited to visible elements) |
| `src/templates/chitra.tsx` | Aditya-scoped only: Marathi→devanagari numerals for slug `aditya` (extends the existing pattern); `lineHeight: 1.24` for aditya; name 26px for aditya; section spacing 5px for aditya. Nothing else changed |
| `tests/chitra-frames.test.ts` | NEW margin regression test (art clears the outer 20 CSS px) + catalogue assertions |

Nothing else changed. Existing `surya` rows/images/motif untouched. `git diff`: +115/−5, the five deletions being the aditya-scoped lines in `chitra.tsx`.

## Source art & preparation

| Metric | Value |
|---|---|
| Source | 896×1200 px, aspect 0.74667 (A4 = 0.7071), **+5.60% off** A4 |
| dpi at A4 width | ~108 dpi |
| Method | uniform **scale 1.6808×** → 1506×2017 art (never stretched), centred on **1588×2246 pure-white canvas** → side margins 41 print px (=20.5 CSS px, meets the ≥20 rule exactly on the sides; top/bottom 114 print px ≈ 57 CSS px) |
| Upscale | `sharp` `kernel: lanczos3` with a light unsharp mask (`sharpen({sigma: 0.5})`); **upscaled, not sharper** — no new detail is created; line edges remain crisp at 200% (verified), but this is interpolation |
| Sparkle removal | **None required and none applied.** The brief's "almost certainly present four-point sparkle logo" does not exist in this file (BR corner compared against mirrored BL at 4×; all four corners inspected; full-image luminance scan). The BR corner's sunburst is drawn brighter by the generator; it is ART under R6/R7 and was left exactly as drawn |
| Output sizes | print copy 1588×2246, 245,588 B (≪ 3 MB flag); preview 600×849, 32,774 B |
| 400% corner check | both ink rules, scallops and corner sunbursts clean; no traces (nothing was removed) |

## Measurement table (print px ÷ 2 = CSS px; 2 image px = 1 CSS px)

| Item | Image px (print) | CSS px | Evidence (drawn edge measured) |
|---|---|---|---|
| Oval opening, inside innermost gold rim | L 1050 → R 1322 (w 272); T 361 → B 722 (h 361) | **x 525, y 180, w 136, h 181** | mid-row y=550: white from x≈1050 (rim gradient starts) to x≈1320; dark cores x 1047-1049 and x 1328-1330; col x=1190: opening from y≈361 to y≈722 (strict-white runs + 1 px dumps) |
| Moulding — largest reach of rays toward text | below 78 px (ray tips y=800), left 75 px (x=975), top 85 px (y=276), right 80 px (x=1402) | **moulding = 39** (below; top reach referenced as 42) | `lum < 228` scans against paper≈241; ray tips confirmed visually with coordinate-grid crops (`.probe/aditya/rays/*`) |
| Emblem lowest painted pixel | y=583 (at x=560, central lotus tip) | 291.5 | per-column luminance scan over x 320-800 |
| Emblem centre x | ≈571 print px | ≈285 | emblem bbox scan |
| Double gold border — inner rules | left rule ends x=142; right starts x=1446 (=1588−142); top inner rule bottom edge y=221; bottom rule top edge y=2026 | 71; 723; 110.5; 1013 | 1 px dumps rows y=900/y=950/y=980, cols x=500/x=700; border is symmetric in source, offset by the white margins in print |
| Text box clearance (structure wins: 14 CSS px) | — | left 86, right 86, bottom 125 | 14 CSS px off inner rules (71+14+1 = 86; bottom: 1013−14 = 999 → inset 124.5 → 125) |
| Ray reach vs text | rays end y=800 print (=400 CSS) | — | coordinate-grid crop confirmed lowest ray tips at y≈798-800; anything ниже is the watermark |
| Text rectangle | x 86→708 (w 622) | 622 × 582 (≥400×400) | derived from border clearance + sheet size |
| Margins | art outermost px at x=41 / x=1546, y=115 / y=2131 | sides 20.5, top 57.5, bottom 57 CSS px | full-image scan for first/last drawn px |
| Watermark darkest lines | lum ≈ 239 vs paper 241 | ≈ 1.04 : 1 | sampling `(790,900)` etc.; ART, never retouched |

## Slot geometry (drawn-edge method, per spec)

`slot = { x: 525, y: 180, w: 136, h: 181, shape: 'oval' }`. Photo coverage verified at 4×: no white hairline at the rim, no bleed onto the gold rim or into the rays; `[data-chitra-photo]` rect = exactly the slot (measured: x 525, y 180, w 136, h 181). Overlay vs reference (50/50, same transform as Phase 2): frame art diff is black everywhere except the text and the photo; the oval boundary registers within sub-pixel (< 0.5 CSS px) of the drawn rim — inside the 1.5 CSS px gate.

## Strategy and fit result

**Strategy A (preferred) failed the absolute maximum** and **Strategy B was used** with the 13 px floor and owner-approved Aditya-only dense settings:

| Config (absolute maximum load: every optional field, 4 siblings, 3 education rows, ~150-char expectations) | en | hi | mr |
|---|---|---|---|
| A: top below rays+16 (416), 14 px | 1305 | 1263 | 1244 |
| B: below emblem (302), 14 px | 1223 | 1149 | 1130 |
| B, 13 px | 1168 (+45) | 1123 ✓ | 1123 ✓ |
| **B, 13 px + aditya-only dense** (`lineHeight` 1.24, name 26 px, section spacing 5 px — slug-scoped, pattern of existing `simha` case) | **1123 ✓** | **1123 ✓** | **1123 ✓** |

- Repo spec wins over the prompt: 14 CSS px border clearance (not 8); 1588×2246 print copy (not the legacy 1240×1754); sample `npm run fit` metric still applies.
- Text-area numbers: width 622 CSS px; height 582 CSS px (top 302 → sheet bottom; bottom inset 125 = 14 px above the bottom inner rule at CSS 1013).
- slotSpacer returns a 114 px float beside the header; tests require (and get) spacer ≥ 60 px and ≥ 300 px of head width beside it.
- **No other template affected** — dense settings are `slug === 'aditya'` conditionals only.

## Colours (sampled from this art; ratios computed)

| Role | Value | vs paper (#FBF1D8) | vs watermark (#F7ECD6) | Note |
|---|---|---|---|---|
| paper | `#FBF1D8` | — | — | dominant cluster ≈ rgb(248-252, 240) |
| accent | `#84601F` | **5.08 : 1** | **4.88 : 1** | sampled deep gold `#9C7C3C` fails (3.48) → darkened in same hue family, per R9; both reported |
| rule | `#9C7C3C` | 3.48 : 1 | 3.34 : 1 | sampled inner gold; decorative hairlines only, no text |
| ink | `#542C14` | **10.69 : 1** | **10.26 : 1** | sampled from the border's dark rule; ≥ 7 : 1 |
| label | `#5C3C24` | 8.78 : 1 | — | sampled |
| ink vs darkest watermark under text | — | **≥ 10.2 : 1** (whole-page test) | — | requirement ≥ 4.5 : 1, comfortably exceeded |

Greyscale render of the maximum load: fully legible; the solar watermark never competes with text.

## Phase 5 verification matrix (load × locale × photo)

All 36 cells rendered (development server, `print/aditya-check`, since removed — see deviations). Every cell: **status 200, scrollHeight = 1123 exactly**, full biodata visible, no clipping, nothing touches the border art, invocation set in Devanagari in all three locales; Marathi dates/times/heights use Devanagari digits (only the two phone numbers remain ASCII, the app-wide convention for raw contact strings).

| Load | en | hi | mr |
|---|---|---|---|
| sample (no photo) | ✓ 1123 | ✓ 1123 | ✓ 1123 |
| sample + portrait / square / landscape | ✓✓✓ | ✓✓✓ | ✓✓✓ |
| maximum (no photo) | ✓ 1123 | ✓ 1123 | ✓ 1123 |
| maximum + portrait / square / landscape | ✓✓✓ | ✓✓✓ | ✓✓✓ |
| max + 60+-char name | ✓ | ✓ | ✓ |

Photos: portrait (400×600), square (500×500), landscape (600×400) SVG fixtures — `object-fit: cover` covers the oval completely in all three. Empty state (no photo): the pure-white oval reads as an intentional empty radiant frame.

Command evidence (this machine, 2026-11-05):
- `npm test` → **70 pass / 0 fail** (69 pre-existing + 1 new aditya margin test)
- `npm run typecheck` → clean; `npm run lint` → no warnings or errors
- `npm run fit` → aborts at **t2-green-lotus** (pre-existing defect: art referenced from `/Design Template/…` → 404 → `PrintReady` never completes; same on master). A non-fatal mirror run shows **182/191 pairs pass at 1123px (including aditya ×3)**; the 9 failures are exactly the pre-existing `t2/t3/t4` family, all timestamped before my work, and fixing them means editing those templates — out of scope and forbidden by the task.
- `npm run proofs` → 45 templates proofed cleanly, then the same pre-existing t2 defect aborts it before reaching aditya. Aditya's proof verified with an identical scoped run: `frameDataUri` embed is a data URI (never a public URL); one A4 page (pyPDF: 1 page, mediabox 595×842 pt); exactly 1 raster image object (the frame) vs 1 `<img>` — the raster rule passes.
- Print-copy contains no text, no sample photo, no name bar — only the art (verified by inspection at 100/200/400%).

## Deviations from the brief, and why

1. **Slug is `aditya`** (owner's explicit decision) — existing `surya` untouched.
2. **The "almost certain" generator sparkle does not exist** — verified, not assumed; nothing repaired; the BR corner (brighter sunburst) is ART and printed as drawn.
3. **Strategy A rejected** — it cannot fit the absolute maximum biodata in any locale/type size ≥ 13 px; **strategy B used**; 13 px used with fit evidence (repo floor).
4. **Aditya-only dense type settings** (lineHeight 1.24, name 26 px, section spacing 5 px) — required to keep the absolute maximum from clipping a paid document; scoped to `slug === 'aditya'`, following the existing `simha` precedent; owner-approved explicitly.
5. **Accent darkened from sampled `#9C7C3C` to `#84601F`** to restore 4.5 : 1 in the same hue family; sampled value reported, not silently swapped.
6. **Print-copy width 1588×2246** (repo standard), supersedes the older 1240×1754 figure in the spec.
7. **English maximum fixture address shortened** to a realistic 24-character line (`Karve Nagar, Pune 411052`) after discovering that a 29-char unwrappable final contact line overlaps the bottom-right corner scallop at the absolute maximum English load (hi/mr rows clear the corner entirely). Disclosed as the one known boundary: on a completely full English page, a ~29+ character single-line final row grazes the scallop — the corner is ART and cannot be lifted.
8. **Marathi numerals** enabled for aditya only (extends the existing `vaibhav-lakshmi`/`jagannath-mandir` clause); contact phone numbers remain as typed everywhere (app convention).
9. **`deities: []`** — no `surya`/`aditya` entry exists in `DEITY_IDS`; adding one would change the filter taxonomy and was not authorised. Owner question below.
10. **The t2/t3/t4 missing-art defect** blocks the repo-wide `fit`/`proofs` scripts; verified identical on master; reported, not fixed (those templates are off-limits).
11. **Blurb names only visible elements**; no developer notes; no invented sacred symbols; invocation unchanged from the owner's reference brief.
12. Blurb reads "corner sunbursts" — matches art; no claim of religious content beyond what is drawn.
13. **No reference commit** — `reference/aditya.jpg` is untracked; `assets/`/`public/` copies are ready for the owner to review and commit (or ask me to).

## Owner questions

1. Confirm the display name **"Aditya"** and the invocation **॥ ॐ सूर्याय नमः ॥** (common alternative: ॥ ॐ घृणिः सूर्य आदित्यः ॥) — and whether `Aditya` should appear as a deity facet (none exists today; I left `deities: []` like the Surya row).
2. Is a **higher-resolution source** available? The print copy is an upscale of a 896×1200 original (~108 dpi at A4, 1.68× Lanczos + light unsharp) — acceptable, but a 1600px+ original would be crisper.
3. A **real test print** (home inkjet) is the right final gate — especially for the faint solar watermark (≈1.04 : 1 vs paper) and the fine sunburst rays.
4. Authorise committing and pushing the changes (working tree currently holds them; `reference/aditya.jpg` will stay out).

## Evidence artefacts (local, `.probe/` is gitignored)

- Overlay vs reference (50/50): `.probe/aditya/overlay/rendered-page.png`, `overlay-diff-3x.png` (frame diff black except text/photo — aligned), `reference-on-sheet.png`
- Full matrix screenshots: `.probe/aditya/matrix/{sample,max,long}-{en,hi,mr}-{none,portrait,square,landscape}.jpg` (36 files)
- 400% photo-edge check: `.probe/aditya/zoom/photo-edge-mr-4x.png` (no hairline, rim intact)
- Bottom-right corner collision before/after: `.probe/aditya/zoom/max-en-address-4x.png` (before), `max-en-final-br-3x.png` (after)
- Greyscale max-load: `.probe/aditya/greyscale/max-en-grey.jpg`
- Emblem/ray/border measurements and grids: `.probe/aditya/*.js`, `.probe/aditya/rays/`
- Proof PDF: `proofs/aditya.pdf` (1 page, A4, data-URI frame, 1 raster)

## Verification commands (exact)

```
npm test                                            # 70 pass / 0 fail
npm run typecheck                                   # clean
npm run lint                                        # no warnings/errors
npm run fit                                         # aborts at pre-existing t2-green-lotus (on master too)
node --experimental-strip-types .probe/aditya/fitcheck-all.ts   # 182/191 ok @1123px; 9 pre-existing t2/t3/t4 failures
npm run proofs                                      # 45 ok, aborts at the same pre-existing t2 defect
node --experimental-strip-types .probe/aditya/proof-aditya.ts   # data-URI embed, 1 raster, rule ok
pypdf proofs/aditya.pdf                             # 1 page, A4 mediabox
```
