# Frame-Aware Kundli Charts Design

**Date:** 2026-11-22  
**Status:** approved design; implementation not started  
**Scope:** ten Kundli chart pages rendered inside every biodata template frame

## Objective

Recreate the supplied chart-reference page structure as a reusable Kundli report system. The chart layout, hierarchy, tables, method footer, and disclaimer remain consistent across chart types. The selected biodata template supplies the outer frame, artwork, paper, typography, colors, borders, and decorative language.

The system must never change astronomical placements because the user changes a biodata template.

## Reference layout recipe

Every chart page follows this order:

1. Existing biodata frame and artwork
2. Small “Example data — layout reference only” label where the page is a design fixture
3. Centered template motif or deity area
4. Centered chart title
5. Optional “Divisional chart” pill
6. Large chart or timing visualization
7. Compact two-column graha/sign/house table
8. Calculation-method footer
9. Astrologer-confirmation disclaimer

The supplied cream paper, Celtic border, and Ganesha artwork are reference composition only. They are not copied onto every template. Each biodata template keeps its own frame identity.

## Supported chart kinds

| ID | Display name | Visual body | Data status |
|---|---|---|---|
| `d1` | D1 Rāśi / Birth chart | North Indian twelve-house chart | current D1 data |
| `chandra` | Chandra Lagna / Moon chart | twelve-house chart rotated from Moon | derived from D1 |
| `surya` | Surya Lagna / Sun chart | twelve-house chart rotated from Sun | derived from D1 |
| `d2` | D2 Horā | twelve-house divisional chart | derived-chart module |
| `d3` | D3 Drekkāṇa | twelve-house divisional chart | derived-chart module |
| `d4` | D4 Caturthāṃśa | twelve-house divisional chart | derived-chart module |
| `d7` | D7 Saptāṃśa | twelve-house divisional chart | derived-chart module |
| `d9` | D9 Navāṃśa | twelve-house divisional chart | derived-chart module |
| `d10` | D10 Daśāṃśa | twelve-house divisional chart | derived-chart module |
| `dasha` | Vimśottarī Dasha | horizontal timeline and period table | timing module |

The first nine chart kinds share one geometry engine. `dasha` uses the same page shell but a timeline body.

## Architecture

```text
Kundli data
  -> chart-kind adapter
  -> chart view model
  -> shared page shell
  -> template frame theme
  -> localized SVG/table/timeline output
```

### Chart data

Chart data is authoritative and independent of presentation:

- signs
- houses
- degrees
- graha identity
- retrograde state
- nakshatra and pada where available
- Lagna or derived reference Lagna
- calculation metadata and flags

### Chart-kind adapter

The adapter selects or derives the view model for one chart kind. It may rotate a chart reference or apply a divisional derivation, but it must not know about colors, fonts, borders, or template artwork.

### Shared page shell

The shell owns the reference hierarchy:

- title/header
- chart stage
- detail table
- method note
- disclaimer

### Frame theme

The frame theme is selected from the existing template definition:

- devotional chrome and deity motif
- Chitra artwork frame
- traditional ruled frame
- minimal treatment
- modern or premium typography/accent

The frame theme controls presentation only. It cannot mutate chart values.

## Visual rules

### Chart pages

- Default to the supplied North Indian diamond geometry.
- Keep the same chart dimensions and house orientation for D1, Chandra, Surya, D2, D3, D4, D7, D9, and D10.
- Display sign numbers in the cells.
- Display graha abbreviations inside cells.
- Display full sign, house, and degree details in the table.
- Stack crowded grahas deterministically.
- Move detail to the table before shrinking labels.
- Preserve a minimum readable print size.

### Dasha page

- Use a major-period strip with one column per period.
- Highlight the current period using accent, pattern, label, and weight.
- Place the period table below the strip.
- Show the current sub-period as a separate line.
- Do not use a geometric chart for Dasha.

### Frame integration

- Reuse the selected template’s paper, border, motif, and typography.
- Keep a clear gap between data labels and decorative artwork.
- Do not introduce the reference’s Celtic frame into unrelated templates.
- Do not place chart labels over deity artwork or portrait openings.
- Reduce ornament density before reducing chart readability.
- Keep the same frame for every chart page generated from one biodata.

## Calculation boundary

The current runtime provides D1 data. Chandra and Surya can be derived as alternate reference-lagna views from the same D1 positions.

D2, D3, D4, D7, D9, and D10 require approved divisional derivation rules. Vimśottarī Dasha requires a separate timing implementation and an approved year-length convention. Until those modules exist, design fixtures must be explicitly labeled as examples and must not be presented as computed customer output.

## Localization

All chart titles, table headings, graha names, method notes, flags, and disclaimer text must be localized for English, Hindi, and Marathi. The chart geometry is language-neutral.

The renderer must support:

- Devanagari labels
- localized digits where the existing document locale requires them
- longer localized names without clipping
- accessible summaries in the active locale

## Accessibility and print

- Use SVG/vector geometry, not rasterized chart images.
- Give each chart an accessible name and text summary.
- Do not rely on color alone for Lagna, Rahu, Ketu, warnings, or current Dasha.
- Keep lines and labels readable in A4 print.
- Keep every page inside the existing A4 bounds.
- Preserve the plain-language calculation disclaimer.

## Acceptance criteria

1. Every catalogued biodata template can render the same ten chart page types.
2. Each chart page keeps the selected biodata template’s frame identity.
3. All geometric chart kinds share one reusable layout implementation.
4. Dasha uses a reusable timeline implementation.
5. Template changes never alter chart placements.
6. English, Hindi, and Marathi render without clipping.
7. Existing biodata pages remain unchanged.
8. Print output has no overflow or overlap.
9. Missing or future calculation data falls back to a clearly labeled state rather than fabricated customer data.
10. Existing tests, lint, typecheck, build, and browser smoke checks remain green.

## Explicit non-goals

- Copying the Celtic frame or Ganesha artwork into every template
- Introducing external geocoding or network calculation
- Adding astrological interpretations or dosha verdicts
- Claiming scientific validity
- Changing the current privacy promise
- Replacing existing biodata template renderers
