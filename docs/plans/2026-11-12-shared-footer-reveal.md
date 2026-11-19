# Shared Footer Reveal Implementation Plan

**Goal:** Reveal the existing footer beneath page content on every page that uses it.

**Architecture:** A client-side wrapper around the server-rendered footer measures its height and uses Motion scroll progress to control opacity. Enable sticky layering only when the footer fits the viewport and motion is allowed; otherwise preserve normal document flow.

**Tech Stack:** React, Motion, existing Toran CSS and Playwright.

- [x] Add a failing browser check for sticky position, scroll-linked opacity and fallback behavior.
- [x] Implement the shared footer wrapper and page layering without changing footer content or links.
- [x] Verify desktop, mobile, tall footer, keyboard, reduced motion, no JavaScript, translations and representative routes.
- [x] Run tests, lint and typecheck; document any remaining limitations.

Verification used isolated Chromium and a temporary short-page fixture. A production build, physical devices and other browser engines were not tested. The Motion+ example source was not used.
