# Kundli Chart Design System

**Status:** design specification
**Scope:** reusable visual system for every biodata frame
**Languages:** English, Hindi, Marathi
**Print target:** A4 portrait

## Purpose

The Kundli renderer must be data-first and theme-second:

1. Calculate or receive chart data once.
2. Keep planetary placements unchanged when the biodata template changes.
3. Render the same data through a chart-specific layout and the selected biodata frame.
4. Treat example values in these documents as visual reference data only, not astrological authority.

The current application contract is D1/Rāśi with Lahiri ayanāṃśa, mean Rahu/Ketu, and whole-sign houses. D9, D10, and Dasha are documented here as future report modules.

## Chart catalogue

| Module | Purpose | v1 status | Visual primitive |
|---|---|---:|---|
| D1 Rāśi | Main birth chart | Current | 12-house geometric chart |
| D9 Navāṃśa | Marriage and dharma divisional chart | Future | 12-house geometric chart |
| D10 Daśāṃśa | Career and public-work divisional chart | Future | 12-house geometric chart |
| Vimśottarī Dasha | Timing sequence | Future | horizontal timeline/table |

Do not add a separate Bhāva Chalit design while the canonical house model is whole-sign. If that convention is added later, it needs a separate approved module and data contract.

## Shared visual tokens

```text
page:          A4 portrait, 794 × 1123 CSS px at 96 dpi
safe inset:    52 px
content width: 690 px
chart size:    420 px preview / 520 px print
space scale:   4, 8, 12, 16, 24, 32, 48 px
hairline:      1 px
frame line:    2 px
hero line:     3 px
corner radius: 0 px for traditional frames, 8 px maximum for modern frames
```

### Semantic color roles

The frame supplies actual colors. The renderer consumes roles, never hard-coded template colors.

| Role | Use |
|---|---|
| `paper` | page background |
| `surface` | chart interior |
| `ink` | primary lines and headings |
| `mutedInk` | degrees, nakshatra, helper text |
| `frame` | border and ornaments |
| `accent` | section title and selected house |
| `lagna` | Lagna marker, also differentiated by shape |
| `node` | Rahu/Ketu marker, also differentiated by glyph |
| `warning` | approximate or ambiguous calculation notice |

Minimum contrast: 4.5:1 for normal text, 3:1 for large text and non-text lines.

## Typography

| Layer | English | Hindi/Marathi |
|---|---|---|
| page title | frame display face | Devanagari-compatible display face |
| chart labels | readable sans or serif | Devanagari-compatible text face |
| graha code | bold, 14–18 px | bold, 14–18 px |
| sign/house code | 11–13 px | 11–13 px |
| degree/nakshatra | 9–11 px | 9–11 px |

Never use an ornamental display font for dense chart labels. Long labels may wrap, but a graha code must remain visible.

## Renderer rules

```text
chartData -> chartGeometry(chartType, style) -> chartLabels(locale) -> frameTheme(theme)
```

- `chartData` contains signs, houses, degrees, nodes, and metadata.
- `chartGeometry` decides positions only.
- `chartLabels` decides language and abbreviations only.
- `frameTheme` decides paper, ink, borders, motifs, and ornaments only.
- A theme change must never mutate `chartData`.
- Every chart has a text summary for screen readers and print fallback.

## Frame adaptation

Each biodata template maps to the same semantic slots:

| Slot | Requirement |
|---|---|
| `pageHeader` | chart title and optional birth summary |
| `chartStage` | dominant chart or timeline |
| `detailRail` | graha table, notes, or dasha rows |
| `ornamentZone` | frame motifs with no data labels |
| `footer` | calculation method and disclaimer |

Rules:

- Keep a clear 24 px minimum between chart labels and ornaments.
- Reuse the template's border language; do not draw a second unrelated frame.
- Use devotional motifs as decoration, never as a data symbol.
- Preserve photo and biodata safe areas when the Kundli is embedded in an existing page.
- For dense frames, remove ornament before reducing label size.

## States

| State | Visual behavior |
|---|---|
| computed | normal chart plus method note |
| manual | chart plus “user-entered placements” badge |
| approximate time | warning strip; Lagna is marked approximate |
| ambiguous sign | dotted outline on affected label |
| missing time | omit reliable Lagna-dependent claims |
| crowded house | stack labels with deterministic priority |
| mobile preview | chart scrolls or scales; no label clipping |

## Accessibility and print

- Do not communicate Lagna, Rahu, Ketu, or warnings through color alone.
- Use text, shape, and glyph differences.
- Give each chart an accessible name and a plain-language placement summary.
- Keep chart lines at least 1 px on screen and 0.35 pt in print.
- Do not rasterize the chart; use SVG or print-safe vector primitives.
- Keep the chart inside the A4 safe inset.
- Include a plain footer: “Calculated placements are for reference and should be confirmed with an astrologer.”

## Nano Banana prompt contract

Use one prompt per chart, one language at a time. Attach the biodata frame as the first reference image and any chart style reference as the second. Ask for a single A4 portrait design board, not a collage of unrelated concepts.

Every prompt must state:

- “This is a visual design reference, not an astronomical calculation.”
- Use the supplied example data exactly.
- Preserve the supplied frame's border, palette, paper, and motif language.
- Keep chart labels large and legible.
- Do not invent planets, signs, or extra houses.
- Return a clean flat front-facing page, no mockup device, no 3D perspective.
