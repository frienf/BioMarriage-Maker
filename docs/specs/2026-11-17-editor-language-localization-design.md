# Editor language detection and template localization

## Goal

While entering biodata, users should be able to type naturally without manually
changing the document language each time. Template names and descriptions
should appear in the language appropriate to the current context.

## Approved behavior

- Detect English, Hindi, or Marathi from text entered in any free-text biodata
  field and update the editor's document-language selection when there is a
  confident word-level match.
- Keep the current document language for empty, short, mixed-script, tied, or
  ambiguous text. For Hindi and Marathi text in Devanagari, a unique leading
  score with at least two matches wins even when both languages have matches;
  script alone is not sufficient to distinguish them.
- Detect Hindi and Marathi only when typed in Devanagari; do not infer those
  languages from Latin-letter transliteration.
- Never translate or transliterate user-entered biodata.
- Keep the language selector available. Later confidently detected text may
  change its selection.
- In the editor, display template names and descriptions in the selected
  document language. Outside the editor, display them in the page's site
  language.
- Preserve the editor's existing layout and keep site language independent of
  document language.

## Design

### Language detection

Use a small, pure, client-side word-based detector with curated,
language-specific word lists. Evaluate the text of the field being edited,
rather than unrelated saved or sample fields. Require at least two
language-specific word matches and a unique leading language score before
updating `docLocale`. For same-script Hindi/Marathi input, the unique leader
wins even when the other language also has matches; script alone, ties, and
insufficient evidence leave the selection untouched. Detect Hindi and Marathi
only in Devanagari, not Latin transliteration. Do not send biodata to an
external service or add a language-detection dependency.

If the detected language is not in the selected template's `docLocales`, keep
the template and current document language. Show a localized explanation that
the template does not support the detected language; never switch designs
automatically.

When detection changes the document language, the existing language selector
and document preview update immediately. Provide a localized polite status
announcement for assistive technology without moving focus or interrupting
typing.

### Template metadata

Add static English, Hindi, and Marathi names and descriptions to the template
catalogue's metadata model, with complete coverage for every template. Keep
these translations separate from the user's biodata and from the site's UI
messages.

Use document language for editor template options and the selected template's
description. Use the route's site language for template cards, gallery search,
template detail content and metadata, review and order template names, and
other non-editor template-name surfaces. Existing UI labels continue to use the
site's current locale.

### States and recovery

| Input state | Expected behavior |
| --- | --- |
| Empty or too short | Keep the current document language |
| Confident English text | Select English |
| Confident Hindi text | Select Hindi |
| Confident Marathi text | Select Marathi |
| Mixed-script, tied, or ambiguous text | Keep the current document language |
| Hindi/Marathi text with a unique leading score and at least two matches | Select the leading language |
| Later text clearly indicates another language | Update selection and preview |
| Manual language selection | Apply immediately; later confident typing may update it |
| Detected language unsupported by selected template | Keep template and current document language; explain the limitation |

Detection has no network or loading state. An uncertain result is not an error
and does not alter the user's text.

## Verification

- Unit-test confident English, Hindi, and Marathi phrases, plus empty, short,
  ambiguous, mixed-script, tied-score, and Latin-transliterated Hindi/Marathi
  input, plus same-script Hindi/Marathi input where a unique leader wins even
  when both languages match.
- Verify editor changes to `docLocale` without modifying the edited value, and
  that preview/selector follow the new selection.
- Verify unsupported detected languages do not change the selected template or
  document language and provide a localized explanation.
- Verify every template has localized name and description data for all three
  locales.
- Verify gallery, search, detail-page content and metadata, and review/order
  template labels use the site locale, while editor metadata uses document
  language.
- Verify language changes do not move focus and are announced politely.

## Out of scope

- Translating or transliterating user-entered biodata.
- Automatically changing the site's UI language based on biodata.
- Sending typed text to a third-party language service.
