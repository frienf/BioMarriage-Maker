# Preview zoom implementation

- [x] Add failing tests for zoom limits and focal-point scroll calculations.
- [x] Add a shared zoom viewport, touch pinch handling, drag panning and accessible localized controls; wrap each gallery, editor and review sheet without altering the underlying A4 article.
- [x] Verify zoom and scrolling on mobile and desktop, keyboard controls, no-JavaScript fallback, existing overflow/payment checks, translations, tests, typecheck and lint. Record any blocked checks.

Browser checks used an isolated development copy because existing servers share `.next`. The broader UI audit passed its preview checks but timed out on the homepage; physical-device testing and a production build were not run.
