# Template photo and text alignment

## Goal

Correct the photo placement and text layout of the existing biodata templates without changing their identity, field model, prices, or paid-order behavior. Existing uncommitted work must be preserved.

## Approach

Render every listed template with a portrait at the actual 794 × 1123 CSS-pixel A4 dimensions, after styles, fonts, and images have loaded. Visually compare the photograph to the opening drawn in the artwork, rather than treating the image and its HTML container having equal sizes as proof of alignment. Review each page of multi-page templates.

For artwork-based designs, measure the opening and text-safe area against the actual prepared frame image. Adjust each affected frame's slot position, dimensions, mask, and text insets as appropriate. Keep the photograph inside the opening and keep text clear of the frame, portrait, and prominent decorative artwork. Where available space is limited, use a readable layout that accommodates existing content rather than silently omitting fields. Retain intentional borders and photo mats on templates that draw them in code.

Review no-photo and photo states, and check supported English, Hindi, and Marathi locales, long names, and densely filled biodata. Preserve preview and PDF rendering consistency and the existing page-overflow safeguards. If a maximum-data case cannot fit without unacceptable typography or a layout that misrepresents content, record the limitation instead of claiming it fits.

## Verification

- Add focused regression coverage for corrected geometry and for text/photo collisions; image-box equality alone is insufficient to validate artwork alignment.
- Capture and visually inspect corrected full-size template renders against their frames, including the explicitly identified problem designs.
- Run appropriate existing tests, type checking, linting, and page-fit checks where the local environment supports them.
- Report the scope checked, remaining issues, and any unavailable verification. Do not claim perfection or a pass based only on successful rendering.
