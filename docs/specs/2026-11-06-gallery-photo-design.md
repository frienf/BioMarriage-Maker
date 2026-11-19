# Gallery photo and template-fit review

## Goal

Use the user-supplied portrait in public sample gallery previews for every template, including currently photo-free minimal layouts, and measure whether photos, text and artwork fit together. This approval makes the supplied photo public in the gallery; it does not authorize publication of any real personal details with it. Existing fictional sample names and contact details remain fictional.

## Design

- Add the supplied image as a static sample asset and apply it consistently to gallery template samples. Preserve customer-provided photos and empty-photo behavior in the real editor and purchased documents.
- Ensure every catalogue template can display the sample portrait. Where a template deliberately has no photo, add a photo layout without removing its ability to render without a customer photo. Preserve each template's existing aesthetic and other content.
- Use an appropriate portrait crop and position that keeps the face visible. Do not distort the image.
- Preserve unrelated existing changes, especially in `src/templates/sample.ts` and template definitions. Do not commit or push unless explicitly requested.

## Verification

- Render every template and its supported document languages with the supplied sample portrait. Include both pages of two-page templates.
- Measure page overflow, text overlap with the portrait and other visible clipping. Inspect gallery thumbnails and representative full-size pages visually; distinguish automated measurements from visual observations.
- Report template-specific failures and measurements. Correct layout defects within the requested scope; do not assume a passing page-height check proves text and photo do not overlap.
- Run relevant tests and report any templates or visual states that could not be verified.
