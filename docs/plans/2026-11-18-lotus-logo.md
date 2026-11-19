# Lotus Logo Implementation Plan

> **For agentic workers:** Use executing-plans to implement this plan inline.

**Goal:** Replace the header's toran brand icon with the approved lotus emblem.

**Architecture:** Update the existing decorative `BrandMark` SVG in `src/components/toran.tsx`. Keep its dimensions, theme-aware color tokens, accessible header link and caller unchanged.

**Tech Stack:** React, TypeScript, SVG.

---

### Task 1: Update the brand mark

**Files:**
- Modify: `src/components/toran.tsx`

- [x] Replace the toran paths inside `BrandMark` with the following lotus paths, retaining its existing light/dark token selection:

```tsx
<svg aria-hidden="true" width="34" height="28" viewBox="0 0 120 100" fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d="M60 78 C35 68 38 38 60 22 C82 38 85 68 60 78 M60 78 C35 79 20 61 24 41 C40 42 52 55 60 78 M60 78 C85 79 100 61 96 41 C80 42 68 55 60 78" stroke={gold} strokeWidth="6" />
  <path d="M34 87 Q60 97 86 87" stroke={leaf} strokeWidth="6" />
</svg>
```

- [x] Run `npm run typecheck` and confirm the result; inspect the rendered logo on both header backgrounds if a browser is available. Typecheck passed; browser inspection was unavailable.
- [x] Review the diff without modifying unrelated user changes.
