# Expandable template gallery cards

Clicking a gallery card opens an accessible overlay with a larger preview, template name, price and link to its existing detail page. The overlay closes with its close button or Escape and returns keyboard focus to the originating card. Reduced-motion users get an immediate transition; without JavaScript, cards continue to open the detail page directly.

Use the existing Motion package's `layoutId` for the shared transition and existing Toran colors, type, radii and shadows. Reuse the gallery's template cards and template previews. Existing gallery filters, routes and order behavior remain intact. The preview dialog is the only new component; no dependency or new theme is introduced.

Verify pointer and keyboard opening, close and focus restoration, reduced motion, no-JavaScript navigation, responsive sizing, gallery filtering and existing tests.
