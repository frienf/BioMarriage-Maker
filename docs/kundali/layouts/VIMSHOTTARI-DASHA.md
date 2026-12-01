# Vimshottari Dasha reference-locked layout

## Source and crop

- Assigned reference: `reference/Kundli/image_a2252f5f.jpg`
- SHA-256: `57CE53E3479E0EFB1CC40B6B2ECD54E07D880A073671990173F4698800D251FA`
- Image: **896 × 1200 px**. Cropped chart reference region (timeline) is
  `(x=106,y=447,w=684,h=181)`; measured source table region is
  `(106,772,684,246)`.
- Normalized timeline crop: `(0.118304,0.372500,0.763393,0.150833)`;
  normalized table: `(0.118304,0.643333,0.763393,0.205000)`.
  No generated crop or browser screenshot is claimed.

## Exact geometry and coordinate diagram

The manifest is `src/templates/kundli/layouts/vimshottari-dasha.ts`, with
viewBox `0 0 896 1200` and aspect ratio `896/1200`. The immutable timeline
box is `(108,451,680,174)` normalized to
`(0.120536,0.375833,0.758929,0.145000)`, and the table box is
`(108,650,680,220)` normalized to
`(0.120536,0.541667,0.758929,0.183333)`. The measured source crop above is
kept separately because it includes the reference's rendered bounds.

The timeline is horizontal. Its exact local block table (x, y, width, height)
is: `mercury (0,0,.120588,1)`, `ketu (.120588,0,.120588,1)`,
`venus (.241176,0,.229412,1)`, `sun (.470588,0,.091176,1)`,
`moon (.561765,0,.138235,1)`, `mars (.7,0,.105882,1)`, and
`rahu (.805882,0,.194118,1)`. These are the manifest label widths
`82,82,156,62,94,72,132` over 680 px. Tick positions are
`0,.12,.24,.47,.56,.70,.80,1`; they are normalized along the horizontal
timeline axis. There are no houses or sign anchors in this layout.

**Planet label anchors/placement regions:** period label anchors are the seven
block rectangles above. Preferred grouping is horizontal; preferred
grouping is **horizontal**: period label, dates, and duration remain grouped
inside each block where space permits; long labels may use the existing table,
not an invented chart region.

## Text, table, and state contract

Typography ratios are title/body `1.50`, label/body `1.25`, line-height `1.15`.
**Table specification:** `period .39 | start .21 | end .21 | duration .19`.
**Immutable layout properties** are viewBox, timeline/table bounds, horizontal axis,
block order, block widths, and tick positions. Theme-dependent properties are
colour, stroke, font family, current-period emphasis colour, and page chrome.
Dynamic data properties are period names/order, start/end dates, durations,
current-period state, translated labels, and table rows. Fixture block names
are geometry labels, not production user data.

### Date labels and current-period treatment

Timeline date labels are renderer-generated tick labels, not fixed text from the
JPG. The manifest supplies normalized tick positions
`0,.12,.24,.47,.56,.70,.80,1`; the renderer clamps each position to `0..1`,
maps it across the measured timeline box, and derives an ISO `YYYY-MM-DD` date
from the first period start and the total period duration. Each date is centered
on its tick, with a short rule below it, while each period's start/end dates and
duration remain in the measured table below the timeline.

The current period is identified by the data model and rendered with the
`dasha-current` diagonal accent pattern, `aria-current="true"`, and a
`Current period` label under the graha abbreviation. Non-current blocks have no
pattern. The accent pattern is theme-dependent (`theme.accent`); block order,
width proportions, label anchors, tick positions, and table placement remain
manifest geometry.

Known reference defects: the JPG is raster, its example dates are not a data
contract, and the source/table measurements do not use exactly the same
vertical bounds as the manifest timeline/table boxes. **Visual comparison screenshot/evidence paths:**
**status NOT CAPTURED**. React/browser
dependencies are absent in this worktree; therefore no screenshot, console
capture, font inspection, or pixel diff is claimed.

## Acceptance test results

`node --test --experimental-strip-types tests/kundli-reference-layouts.test.ts`
passes Dasha registration, separate timeline metadata, and documentation
completeness assertions. `tests/kundli-reference-measurements.test.ts` pins
the source dimensions and crops. Browser/PDF comparison remains unverified.
The remaining 15 chart docs are deferred; this slice claims only D1, D9, and
Vimshottari Dasha.
