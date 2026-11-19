# Preview pinch-to-zoom

Add the same zoom interaction to biodata previews in the gallery dialog, editor and review screen. On touch devices, pinching zooms the document and dragging pans it when enlarged. Provide zoom-in, zoom-out and reset buttons for mouse and keyboard users, with the current zoom level available to assistive technology. At the default scale, preserve normal page scrolling.

The zoom affects the on-screen preview only. Keep the underlying A4 document geometry, overflow checks, watermark, payment flow, links and existing Toran styles unchanged. Reuse existing tokens and dependencies. A preview remains visible and usable without JavaScript; controls must not suggest functionality that cannot work without it.

Verify pinch and pan, buttons and keyboard access, scale bounds, reset, normal scrolling, desktop and phone layouts, and the existing preview and overflow checks.
