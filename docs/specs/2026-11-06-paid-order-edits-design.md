# Paid order edits

## Goal and scope

Let a customer make up to two free saved changes to a paid biodata during the existing order lifetime, without paying again. The order link remains the bearer credential; no account is introduced. This feature does not complete payment-provider verification or replace the outstanding support and legal placeholders.

## Customer experience

- An active, paid, non-deleted order with edits remaining offers an **Edit biodata** action on its order page. An expired, unpaid, refunded, deleted, or exhausted order cannot be edited; explain the applicable state without exposing another order's details.
- The edit action loads the purchased biodata into the existing editor, rather than relying on the unrelated local new-order draft. The customer may change personal details, photograph, document language, and templates whose current catalogue price is no greater than the original price paid. The original price remains unchanged. Allow the order's existing template even if its catalogue price has risen since purchase.
- Previewing, navigating between sections, cancelling, or submitting unchanged data does not consume an edit. Show the remaining count and a clear save action. On a successful save, return to the order page and show the updated count. Preserve unsaved input when validation or saving fails, with actionable feedback.
- Keep the established visual style and accessible form controls. Cover loading, invalid or expired link, exhausted edits, no changes, validation errors, network errors, and successful save. Warn before abandoning unsaved changes. Do not overwrite the customer's separate new-order draft.

## Server rules and data

- Authorize order reads and edits with the existing high-entropy order token. Return personal data only for an eligible order, with private/no-store responses; do not log biodata or expose tokens beyond the existing order-link flow.
- Validate the submitted biodata and template, language compatibility, glyph support, and publication rules on the server. Reject unsupported, more expensive, invalid, expired, unpaid, refunded, deleted, or exhausted updates without changing the order or consuming an edit. Keep preview overflow safeguards before saving.
- Commit changed biodata, selected template and language, and one increment to `editsUsed` atomically. Preserve the original price, payment reference, expiration, downloads used and download limit. Use an expected version or equivalent concurrency control to reject stale simultaneous edits rather than silently overwrite a customer's changes or spend multiple edits on a retry.
- Invalidate the old PDF upon a successful save. Associate cached output and in-flight renders with an order revision, so a render started before an edit cannot become the current PDF after the edit, and a successful subsequent download cannot return stale content. Preserve the existing deletion and download-limit guarantees. Handle failed rendering without charging a download.
- Avoid persisting sensitive edit drafts in the shared new-order local-storage key. Deleting or expiring an order must prevent further reads and saves even if an edit page was already opened.

## Verification

- Exercise the user flow from a paid order through preview, save, updated count, and regenerated PDF; verify two saves succeed and a third is refused.
- Verify no-op and invalid saves do not consume an edit, original pricing and download allowance remain unchanged, and a more expensive template is rejected server-side even if submitted directly.
- Test inactive, expired and deleted orders; concurrent/stale submissions; save-versus-render and delete-versus-render races; retry after network or PDF failure; and isolation from an existing local draft.
- Run existing unit and relevant integration checks. Database-backed tests must use a safe, isolated test database, never production data. Use payment test mode only if the necessary environment is available; otherwise report the unverified path clearly.
