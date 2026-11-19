# Privacy paragraph scroll reveal

On the homepage, progressively emphasize the existing privacy paragraph word by word as its section moves through the viewport. Use Motion for React's `useScroll` and `useTransform`; retain the existing Toran typography, colors and paragraph layout. The heading, legal link, privacy cards, other pages and biodata/PDF content remain unchanged.

Use the existing English, Hindi and Marathi translations without changing their text or reading order. Words start at a readable, contrast-compliant muted color and become fully emphasized as the user scrolls; scrolling backwards reverses the progression. The paragraph remains fully readable without JavaScript and when reduced motion is requested. Provide the paragraph as one coherent accessible text, not individually announced words.

Verify the effect across the scroll range on desktop and mobile, translations, screen-reader text structure, contrast, reduced motion, no-JavaScript rendering and the existing homepage interactions.
