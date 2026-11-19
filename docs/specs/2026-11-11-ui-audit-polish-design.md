# UI audit polish

## Direction and scope

Keep the existing Toran brand, page structure, content, routes, template artwork and application behavior. Make the audit's focused UI repairs rather than redesigning the site.

## Changes

- Scale A4 previews to their available width on small screens in template details, the editor and review, keeping their proportions and existing desktop sizes. Preserve the full printable sheet, preview watermark and overflow measurement.
- Correct the homepage accent action's text contrast and strengthen field and language-selector borders against their backgrounds. Keep focus indicators and accessible labels intact.
- Make homepage content visible when JavaScript is unavailable while retaining appropriate motion for users who permit it.
- Make pricing tiers scannable without dumping the full catalogue into a single card, and give the gallery action an action-oriented label. Keep pricing sourced from the catalogue and preserve existing links.
- Replace the width transition on the section rule, prevent invalid field borders from shifting layout, and reuse existing color tokens where practical. Preserve the brand palette and reduced-motion behavior.

## States and verification

Existing first-use, loading, validation, error and paid-order states remain intact. Verify representative template, editor and review screens at desktop and narrow widths, including English, Hindi and Marathi where practical. Check that previews fit without clipping, content remains visible without JavaScript, and primary actions and field borders meet contrast requirements. Run relevant automated checks and report any unavailable verification.

## Out of scope

Do not invent a legal company name or decide the removed portfolio route's destination. Do not replace template artwork or change payment, order or document-generation behavior. Investigate the showcase separately if it requires non-UI changes.
