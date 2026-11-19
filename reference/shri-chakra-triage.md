# Shri Chakra (`shri-chakra`) — triage (Phase 0–1)

**Slug collision (owner-resolved):** the requested slug `sri-yantra` is taken by
the existing Vaishnava-tilak chitra frame (pinned by `prepare-frames.ts`,
`tests/chitra-frames.test.ts`, `chitra.tsx`) — the brief's input was renamed to
`shri-chakra` with the owner's approval. Title: **Shri Chakra**. Motif: new `sri`
(`॥ श्रीं ॥`, invLang `sa`, `classic`, Durga classical pairing Rozha/Martel,
tileOpacity 0.11); deities `['parvati']`; collection `devotional`; ₹49; 1 page;
en/hi/mr. Duplicate check: no identical art; closest family members
`durga-yantra`, `trinetra`, `kamadeva`, `sri-yantra` (vaishnava) — not the same
design; proceed with a distinct title and blurb (owner approved).

**(a) Source** — `Design Template/image_dd5e0e78.jpg`, 896 × 1200, ratio
0.7467 (5.6 % off A4's 0.7071), ≈ 108 dpi at A4 width. Both gates fail; the
R2/R8 fix is pre-authorised. The source carries a 20–24 px off-white artefact
border (lum 240–249), cropped away (crop 21,23,855,1154). The attached image is
a different JPEG-encoding of `Design Template/image_dd5e0e78.jpg`; no
higher-resolution source exists in the repo for this design.

**(b) R1–R13** — all confirmed against the file (see Phase 1 report in the
conversation). Key measured facts: art bbox x 21–875 × y 23–1176; crown apex at
print (798, 192), crown lowest painted pixel CSS y 241; frame outer CSS
x 521–691 × y 141–368; opening (inside innermost line) CSS x 531–681 ×
y 150–358, moulding 10 CSS px; border inner edges at mid-band CSS 32.5/761.3;
bottom corner steps: innerL reaches 164 (source, y 1040–1080) and 255 (y 1090+),
so side insets must be ≥ CSS 155 and the box bottom ≤ CSS 981–990; sparkle =
four-point grey star over the bottom-right corner lotus.

**(c) Inventory** — ART: crown + braided garland, chamfered octagonal double-gold
frame, dark navy stepped border, gold Celtic-knotwork bands, corner lotuses,
Sri Yantra + bhupura gates + rays. BAKED LOGO: the BR sparkle (removed). BAKED
TEXT/PHOTO/NAME BAR: none. WATERMARK: the yantra (lum 204–243). TEXTURE: JPEG
noise (+ the artefact border margin, trimmed).

**(d) Safe area / text rectangle** — after prep: art CSS x 21.5–772.9 ×
y 54.4–1069.0 (≥ 20 CSS px white margins, pure white band, zero non-white
pixels in the outer 40 print px). Working rectangle: sides 162 CSS, top 251
(strategy B), bottom 981 (inset 142) — 470 × 730 CSS px; body starts at
CSS 386 (clear float) → 470 × 595 CSS px of body height.

**(e) Duplicate check** — see above; not materially the same art.

**(f) Motif** — new `sri` (owner-approved): `॥ श्रीं ॥`, invLang `sa`,
`classic`, Rozha head / Martel body (Durga pairing), tileOpacity 0.11, no
figure, no twoPage; `MOTIF_DEITY` has no `sri` entry (the deity-consistency
test skips it); TEMPLATES row carries `deities: ['parvati']` (Lalita Tripura
Sundari = Shakti; owner-approved mapping).

**(g) Route & risks** — Chitra route, layout `chitra`. Risks handled: R8
softness (upscaled, not sharper — verified at 200×/crown/yantra/knotwork at
2–4× zoom); sparkle (masked flop about the corner-pair flip axis 896 — the
image-centreline axis ghosts the lotus by ~5 px; verified clean at 9×/12× and a
2.72-mean diff against the BL corner); max-load overflow (size 13 + the dense
`shri-chakra` kit in `chitra.tsx` + strategy B; the fit budget was the binding
constraint); accent-vs-yantra contrast (darkened to #6B4A22, 5.18 : 1 vs the
darkest art line).

**Gate** — no duplicates, sparkle removable (verified), art not soft by
inspection, motif path clean. Proceed.

**Divergences from the brief (repo wins):**
1. Slug `sri-yantra` is taken; renamed to `shri-chakra` (owner-approved).
2. Print copy is 1588 × 2246 px (the 1240 × 1754 value is legacy; the repo
   tests and prep script standardize on 1588 × 2246).
3. Repo requires hi/mr localized metadata for every template — `catalog.ts`
   therefore gains `TEMPLATE_TRANSLATIONS.hi/.mr['shri-chakra']` (the brief's
   "no other edits" yields to the repo's tests).
