# Stacked notifications

Add a shared, localized toast stack across the app using the existing Toran colors, surfaces, focus styles and Motion dependency. Show the newest notification in front and visually push older notifications back with subtle depth and opacity. Enter and exit transitions use AnimatePresence. The stack fits narrow screens, does not block page controls, and respects reduced-motion preferences by avoiding spatial and 3D movement.

Use notifications for explicit actions: order-link copy success or failure, photo addition or removal, paid-edit save success or failure, and payment-start failures. Do not notify for routine autosaves, and do not claim payment or download success without verification. Keep existing inline validation and important failure messages available; a disappearing toast must not be the only record of an error.

Notifications are announced through an appropriate live region, can be dismissed with keyboard-accessible controls, and do not steal focus. Allow enough time to read success notifications and pause their dismissal while hovered or focused; failures stay until dismissed. Ensure stacked items remain individually reachable and understandable rather than concealing information from keyboard or screen-reader users. Without JavaScript, existing page content and native behavior remain usable.

Verify multiple notifications, order and dismissal, timers and pause behavior, reduced motion, localization, accessibility, mobile layout, and existing editor, order and payment flows.
