# Homepage hover image links

## Direction

Preserve the Toran identity and existing homepage layout. Replace the existing four template-style cards with a vertical list of links to the same Traditional, Devotional, Modern, and Minimal templates. Keep the existing heading and gallery link.

## Interaction

On a hover-capable pointer, show the corresponding real biodata template preview near the pointer, following with spring motion and tilting subtly with movement. The preview must not block clicks or obscure the focused link. Hide it when the pointer leaves the list.

Keyboard focus displays the corresponding preview without requiring pointer movement. On touch devices, show static inline previews. Respect reduced-motion preferences by disabling following and tilt and showing a static preview. Links remain functional if JavaScript or animation is unavailable.

## Design system

Reuse the existing Toran color, typography, spacing, focus and sheet-shadow tokens and existing motion primitives where possible. Do not introduce a new theme, alter the template artwork, or add a dependency.

## Verification

Verify all four link destinations and previews, pointer-follow behavior, keyboard focus, touch fallback, reduced motion and JavaScript-disabled navigation. Check desktop and narrow mobile layouts and run the relevant existing checks.
