# Shared footer reveal

Apply a scroll-linked reveal to every page using the existing shared `SiteFooter`. The footer sits beneath the preceding page content and is uncovered as the user scrolls; its opacity increases from transparent to opaque over the reveal using Motion for React's `useScroll`. Keep the existing Toran styling, localized content, links, page routes and server-rendered footer semantics.

The footer must remain fully visible and operable with JavaScript disabled or reduced motion enabled. Keyboard focus on a footer link makes the footer fully visible. When the footer is taller than the viewport, use ordinary document scrolling so every link remains reachable and no content is clipped. Preserve normal page scrolling, mobile layout and link navigation; do not change the biodata or PDF.

Verify reveal progression and reverse scrolling, representative short and long pages, tall mobile footers, links and keyboard focus, reduced motion, no-JavaScript rendering, and localized footer content.
