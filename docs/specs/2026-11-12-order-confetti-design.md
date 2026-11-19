# Paid order celebration

On the paid order page, pressing the existing Download biodata link starts a brief celebratory confetti burst. A separate, localized Celebrate button on the same paid-order card replays the burst without downloading or changing the order. The download remains a normal link and its existing loading and refresh behavior is unchanged. The effect indicates a download attempt, not confirmation that the PDF was delivered.

Use the existing Toran palette and Motion dependency for randomized particles and spring-driven button feedback; add no dependency. Keep the effect decorative, contained to the viewport, non-interactive, and short-lived. Honor reduced-motion preferences by omitting particle and spring movement. Both controls remain keyboard accessible, and the download link remains usable without JavaScript. Show neither celebration control nor confetti for pending, failed, or refunded orders.

Test download and replay activation, repeated activation, reduced motion, keyboard access, cleanup, and preservation of the download link and order behavior.
