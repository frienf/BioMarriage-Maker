# Editor Language Detection and Template Localization Plan

**Goal:** Detect confident English, Hindi, and Marathi input while users edit biodata, and show template names/descriptions in the language appropriate to each page.

**Architecture:** Add a dependency-free, pure word-list detector. Observe actual text/textarea edits in the editor rather than draft hydration or unrelated fields. Change `docLocale` only when the selected template supports the detected language. Keep template metadata in the catalogue and resolve it through one locale-aware helper.

**Scope:** One cohesive feature: detection, template metadata, and the pages that display it share the existing `DocLocale` and template catalogue. No schema change, network service, or new package.

## Files in scope

- `src/lib/language-detection.ts` (new): pure detector and supported-locale decision.
- `tests/language-detection.test.ts` (new): detector and compatibility tests.
- `src/templates/catalog.ts`: typed Hindi/Marathi copies and a locale-aware metadata helper; English remains the existing `title`/`blurb`.
- `tests/catalog.test.ts`: complete localized metadata coverage, including retained legacy templates.
- `src/components/editor/editor.tsx`: detect user text edits, preserve the selected template on unsupported languages, localize editor template choices, and announce outcomes.
- `src/components/review-pay.tsx`: use the page's site locale for the selected template name and checkout description.
- `src/i18n/messages/{en,hi,mr}.json`: localized detection and unsupported-template feedback.
- Locale-aware metadata surfaces: `src/app/[locale]/templates/page.tsx`, `src/app/[locale]/templates/[slug]/page.tsx`, `src/components/template-card.tsx`, `src/components/template-preview.tsx`, `src/app/[locale]/pricing/page.tsx`, `src/app/[locale]/page.client.tsx`, and `src/app/[locale]/orders/[token]/page.tsx`.

Do not change `src/lib/biodata.ts`, persistence, or database schema: `docLocale` already exists and is stored. Template-rendering section headings are biodata content labels, not catalogue metadata, and already follow `docLocale`; leave them alone. The standalone `/showcase` route currently has no site-locale route or selector, so keep its existing English default rather than adding a new language control.

## Implementation tasks

- [x] **1. Specify detector behavior with unit tests.** Add `tests/language-detection.test.ts` for clear English, Hindi, and Marathi phrases; empty/short input; punctuation and case; mixed-script input; ties; same-script Hindi/Marathi input where a unique leader wins despite both languages matching; and Latin-letter transliteration of Hindi/Marathi. Assert that fewer than two language-specific matches or a non-unique leading score returns no detection. Assert Devanagari script alone is insufficient.

- [x] **2. Implement the smallest pure local detector.** Add `src/lib/language-detection.ts` with curated distinguishing word lists, Unicode-aware tokenization, and a typed `DocLocale | null` result. Hindi/Marathi recognition must require Devanagari words; English recognition must use Latin-script word matches. Do not infer a language from script alone, send text anywhere, or add a dependency. Add a small pure compatibility decision if needed so tests can prove that an unsupported result leaves the current locale unchanged.

- [x] **3. Add failing catalogue coverage tests, then complete metadata.** Extend `tests/catalog.test.ts` to assert that the locale-aware metadata helper returns non-empty title and description for `en`, `hi`, and `mr` for every listed template and for the retained legacy templates (`t2-green-lotus`, `t3-murugan-vel`). In `src/templates/catalog.ts`, add required `hi` and `mr` copies to every catalogue entry and export one helper that resolves `{ title, blurb }` for a requested locale. Keep existing English `title`/`blurb` as the English source. Translate the metadata, not user biodata.

- [x] **4. Wire detection to real editor text edits.** In `src/components/editor/editor.tsx`, observe changes from text and textarea controls in the active step form, including nested education and sibling fields. Exclude selects, radios, dates, times, numeric-only, telephone, and email controls. Do not inspect existing saved/sample biodata on hydration and do not run detection for manual language selection. On a confident result supported by the selected template, update only `docLocale`; do not modify the field value or move focus. If unsupported, keep both the template and current document locale and show a localized explanation. Give successful changes and unsupported results a separate polite live announcement; clear stale feedback on a later compatible detection or manual selection.

- [x] **5. Localize the editor and review flow.** Render template option names and the selected template's description from the metadata helper using `data.docLocale`; place the description beneath the existing selector in compact existing typography without restructuring the editor. In `review-pay.tsx`, use the page's site locale for the selected template name and checkout description. Add corresponding feedback messages to all three locale JSON files, interpolating the detected language name as needed. Verify message keys and placeholders match across locales.

- [x] **6. Localize site-language surfaces and search.** Resolve template metadata using the route/site locale in the gallery, cards, preview overlay, detail page (including page metadata and preview labels), pricing summary, home-page preview labels, review flow, and order page. Make gallery search use the metadata for the current site locale. Keep UI chrome on the site locale and keep the biodata preview itself on its document locale. Leave the unlocalized standalone showcase in English as noted above.

- [x] **7. Verify behavior and review the scoped diff.** Run:
  - `node --test --experimental-strip-types tests/language-detection.test.ts`
  - `npm test`
  - `npm run typecheck`
  
  Smoke-test the editor in a browser: type clear examples in all three languages; confirm the selector, selected-template name/description, and preview update without changing the entered text or focus; try short/mixed-script/tied text and confirm no change; verify a same-script Hindi/Marathi phrase with a unique leading score selects that language; use a template that supports only Hindi or Marathi and confirm unsupported detection preserves both selections and announces why. Check gallery/detail/search and pricing under English, Hindi, and Marathi site locales, plus review/order template labels against the site locale while the biodata preview remains in its document locale. Search for remaining user-visible direct `def.title`/`def.blurb` and `tpl.title`/`tpl.blurb` uses and confirm each has an intentional locale or is an internal English fallback. Preserve existing uncommitted work; do not commit as part of implementation.

## Remaining before shipping

- [ ] Native-language review of the Hindi and Marathi template copy.
