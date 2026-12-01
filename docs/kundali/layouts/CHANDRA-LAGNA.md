# Chandra Lagna reference-locked layout

## Source and crop

- Assigned reference: `reference/Kundli/image_257616ca.jpg`
- SHA-256: `4159294B8C1AE04DAA4F10895F4935894F426901AD62F4165199593C4EA456E6`
- Image: **896 × 1200 px**. Cropped chart reference region is the source rectangle
  `(x=168, y=386, w=560, h=461)`; the measured table is `(106,875,684,164)`.
  No synthetic crop or browser screenshot is claimed.
- Normalized crop: chart `(0.187500,0.321667,0.625000,0.384167)`;
  table `(0.118304,0.729167,0.763393,0.136667)`.

## Exact geometry and coordinates

The manifest is `src/templates/kundli/layouts/chandra.ts`, viewBox `0 0 896 1200`,
aspect ratio `896/1200`. The outer frame is `(168,386,560,461)` and the
inner frame is `(174,392,548,449)`, all normalized by the viewBox. The outer
and inner rectangles are immutable double-frame geometry. In chart-local
coordinates, corners are `(0,0),(1,0),(1,1),(0,1)`, edge midpoints are
`(0.5,0),(1,0.5),(0.5,1),(0,0.5)`, and centre is `(0.5,0.5)`.
The exact divider set is the four centre-to-edge-midpoint segments plus the
four corner-to-centre segments, followed by top-to-`(0.25,0.25)`, top-to-
`(0.75,0.25)`, bottom-to-`(0.25,0.75)`, and bottom-to-`(0.75,0.75)`.
House polygons use the Chandra manifest's measured points in house order 1–12:
`[T,NE,O,NW]`, `[A,T,NW]`, `[A,NW,L]`, `[L,NW,O,SW]`,
`[L,SW,D]`, `[D,SW,M]`, `[M,SW,O,SE]`, `[M,SE,C]`, `[C,SE,R]`,
`[R,SE,O,NE]`, `[R,NE,B]`, `[B,NE,T]`; here `A/B/C/D` are
the four outer corners, `T/R/M/L` edge midpoints, and `NW/NE/SE/SW`
are quarter points. The source code is authoritative where this shorthand
uses a repeated corner name.

Sign anchors are, in order, local `(0.5,.08),(.8,.2),(.8,.5),(.8,.8),
(.5,.92),(.2,.8),(.2,.5),(.2,.2),(.42,.42),(.58,.42),(.58,.58),(.42,.58)`;
each anchor carries its corresponding house number and its own measured sign-label
box aligned to that point. Lagna is `(0.5,.22)`. Planet label anchors/placement
regions: labels use each house's measured label box; the local boxes in house
order are
`(.36,.27,.28,.17),(.10,.08,.23,.12),(.03,.32,.18,.18),(.10,.38,.23,.17),`
`(.03,.58,.18,.18),(.10,.79,.23,.12),(.36,.56,.28,.17),(.67,.79,.23,.12),`
`(.79,.58,.18,.18),(.67,.38,.23,.17),(.79,.32,.18,.18),(.67,.08,.23,.12)`.
Preferred grouping/placement is `reference`, then `compact-horizontal-row`;
grouping is **inline-degree**. Chandra Lagna preserves the specific Moon Chart
layout. Chandra Lagna uses the Moon sign as the first house. Chandra Lagna does
not add an ordinary Lagna marker when the reference does not contain one.
Never use example planet data as production data.

## Text, table, and state contract

Typography ratios are title/body `1.35`, label/body `1.15`, line-height `1.15`.
**Table specification:** columns are `graha .17 | sign .17 | house .17 | degree .18 |
nakshatra .31`. **Immutable layout properties** are viewBox, frame rectangles, divider
topology, anchor order, label regions, and column ratios. **Theme-dependent properties**
properties are colour, stroke, font family, and decorative chrome. Dynamic
**Dynamic data properties** are chart values, planet names/positions, Lagna, translated text,
and table rows.

Known reference defects: the JPG is raster and supplies no browser/PDF
comparison artifact; source labels/data are not a production data contract.
Visual comparison screenshot/evidence paths:
Status: NOT CAPTURED
React/browser dependencies are absent in this worktree, so no screenshot,
console, or pixel-diff path is claimed.

## Acceptance test results

`node --test --experimental-strip-types tests/kundli-reference-layouts.test.ts`
passes the Chandra manifest, frame, topology, anchor, and documentation assertions.
Measurement evidence is pinned by
`tests/kundli-reference-measurements.test.ts`. Browser/PDF evidence remains
unverified.
