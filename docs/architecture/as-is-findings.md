# As-is findings: P0-1

## Correction before continuing

- **Active-catalogue checks omit two still-renderable legacy templates.**
  The architecture requires biodata without a Kundli to remain
  pixel-identical (`docs/architecture/hybrid-kundli-architecture.md:63-70`),
  while the requested baseline and the current fit and proof scripts iterate
  `TEMPLATES` (`scripts/fit-check.ts:7-19`, `scripts/proof-sheet.ts:13-26`).
  The catalogue excludes `t2-green-lotus` and `t3-murugan-vel` from that
  list, but still resolves them for saved drafts and paid orders
  (`src/templates/catalog.ts:459-461,651-656`), and their renderers remain
  wired (`src/templates/render.tsx:56-61`). Their existing pixels are
  therefore not covered by the requested baseline. Recommended: complete P0
  with the specified active-catalogue baseline and explicitly mark these
  legacy templates uncovered; require separate legacy regression coverage
  before any later layout wiring. No baseline is regenerated or changed.
  The owner approved this approach on 2026-11-19.
- **Unpaid orders have no demonstrated 14-day expiry.** The roadmap says
  orders are erased after 14 days
  (`docs/architecture/kundli-implementation-roadmap.md:116-117`), but
  `createOrder` stores biodata in an `awaiting_payment` order without an
  expiry (`src/lib/orders.ts:13-35`); `expiresAt` is set when payment is
  marked paid (`src/lib/orders.ts:56-64`). The sweeper selects expired or
  already-erased orders (`src/lib/orders.ts:131-137`, `scripts/sweep.ts:10-16`).
  Therefore unpaid orders are not selected by this sweep solely because of
  age. Other cleanup mechanisms are **UNVERIFIED**. Recommended: treat this
  as an existing privacy blocker, decide an unpaid-order retention policy
  with counsel, and address it in a separately approved change before storing
  any Kundli data; do not alter retention code in P0. The owner approved
  this approach on 2026-11-19.
- **Paid-order edits are a second biodata write path missing from the plan.**
  The interface describes Kundli validation and add-on pricing at order
  creation (`docs/architecture/kundli-integration-interfaces.md:277-279`),
  while the P1-7 file list omits paid edits
  (`docs/architecture/kundli-implementation-roadmap.md:58`). Existing paid
  orders can be edited through `PATCH /api/orders/[token]/edit`
  (`src/app/api/orders/[token]/edit/route.ts:27-46`), and the edit path
  validates and writes the submitted biodata while checking catalogue
  template price, not a Kundli add-on
  (`src/lib/order-edits.ts:43-62,94-115`). Once the proposed optional chart
  field exists, this path would require an explicit entitlement and
  integrity policy; otherwise it could accept an unpaid or unverified chart.
  Recommended minimum for a later approved P1: keep any existing Kundli
  block unchanged in paid edits and require a new order to add or change
  one, with regression tests. This requires expanding the P1-7 file scope;
  no change is made in P0. The owner approved this scope correction on
  2026-11-19; it does not approve P1 itself.
- **The existing fit check does not use a fully filled biodata.** The prior
  plan and README describe that coverage (`README.md:72-78`,
  `docs/superpowers/plans/2026-11-13-kundali.md:61,77`), but the check loads
  the ordinary sample print route (`scripts/fit-check.ts:17-23`), which uses
  `sampleFor()` (`src/app/print/sample/[slug]/page.tsx:40-45`). The English
  sample leaves fields such as `caste`, `complexion`, `income`, `gan`, `nadi`,
  and `charan` at their empty defaults
  (`src/templates/sample.ts:77-114`, `src/lib/biodata.ts:172-206`).
  The 245 passing combinations prove fit for those samples only, not a
  fully filled biodata. Recommended: report the limitation without changing
  the existing check or its baseline in P0; define stronger coverage for a
  later approved phase. The owner approved this approach on 2026-11-19.
- **PDF storage and download sequencing differ from the architecture.**
  `hybrid-kundli-architecture.md:54` says PDFs are cached on disk, and
  `kundli-integration-interfaces.md:281-286` proposes computing report extras
  after consuming a download and says render failures restore the allowance.
  The current code renders into memory (`src/lib/pdf.ts:13-17`), then
  authorizes and consumes the allowance only after a successful render
  (`src/lib/pdf-download.ts:45-48`, `src/app/api/download/[token]/route.ts:10-14,28-33`).
  No allowance needs restoring on render failure in the current flow.
  The owner approved the recommended future correction on 2026-11-19:
  check entitlement, compute and persist extras
  before rendering, then retain the existing post-render atomic authorization
  and consumption; failures must not consume an allowance. Concurrency and
  revision safety remain to be designed and tested.
- **Page indexing in the prior plan needs correction.** Its document model
  assigns the first biodata page index `0` and the second index `1`
  (`docs/superpowers/plans/2026-11-13-kundali.md:180-183`), but its
  `TemplateSheet` interface defaults the document index to `page ?? 0`
  (`docs/superpowers/plans/2026-11-13-kundali.md:329`). The actual
  `TemplateSheet` uses `page?: 1 | 2`, defaulting to `1`
  (`src/templates/render.tsx:21-32`); the editor passes pages `1` and `2`
  (`src/components/editor/editor.tsx:466-472`). For example, that proposed
  default maps the first existing page to index `1`, not `0`. The owner
  approved the recommended correction on 2026-11-19: keep the current
  public `page` prop 1-based and explicitly convert it to a 0-based
  biodata index in the future document-plan adapter.
- The earlier plan says this folder is not a Git repository
  (`docs/superpowers/plans/2026-11-13-kundali.md:35`). On 2026-11-19,
  `git status --short --branch` reported `master...origin/master [ahead 1]`
  and extensive pre-existing modified and untracked files, including template
  rendering code, tests, and the entire `docs/architecture/` directory.
  The owner subsequently committed and pushed the changes at `878b4e0`;
  the new `feature/kundli` branch starts at that commit. The excluded PDF
  remains untracked and is not part of the application checkout.

## Checkout evidence

- The active catalogue has **83 templates**, across **245 template/locale
  combinations**; `CHITRA_FRAMES` has **57 entries**. Counted from the
  exported values with Node; `src/templates/catalog.ts:459-461` excludes
  two legacy duplicates. README's 26-template and 45-test counts are stale
  (`README.md:10,33`); the current `npm test` passed **146** tests.
- Birth fields are `dob`, `tob` and `pob`; horoscope fields include `rashi`,
  `nakshatra`, `gotra`, `manglik`, `gan`, `nadi` and `charan`
  (`src/lib/biodata.ts:59-61,85-92`). Existing fields are user-entered;
  this audit computes no verdict.
- Drafts use browser `localStorage` key `biodata-maker.draft.v1`, with a
  30-day load-time expiry (`src/lib/draft.ts:11-27,33-37`). The editor loads
  a saved draft before a sample and debounces saves by 500 ms
  (`src/components/editor/editor.tsx:72-85`).
- `digits()` formats Devanagari numerals
  (`src/templates/rows.ts:15-23`); `labelsFor()` is imported from
  `src/templates/labels.ts`, not defined in `rows.ts`
  (`src/templates/rows.ts:1-2`, `src/templates/labels.ts:232-236`).
- The final home CTA is already a link to `/templates`
  (`src/app/[locale]/page.client.tsx:344-365`). The middleware matcher
  contains a single source backslash before the dot
  (`src/middleware.ts:6-10`); evaluating that JavaScript string removes
  the backslash and yields `.*..*`. Actual routing behavior has not been
  tested. `gsap`, `@gsap/react` and `@react-spring/three` are imported in
  `src/components/animations/ScrollReveal.tsx:4-5`,
  `src/components/showcase/scene.tsx:9-11` and
  `src/components/showcase/paper-sheet.tsx:5`. No import of
  `chrome-devtools-mcp` was found in `src/`, `scripts/` or `tests/`;
  its dependency remains in `package.json:30`.
- `.agents/skills/typescript-best-practices/SKILL.md` exists and specifies
  TypeScript practices for `.ts`/`.tsx` files. The workspace has `.claude/`
  containing `launch.json`; `.opencode/`, root `AGENTS.md`, `CLAUDE.md`
  and `DESIGN.md` were not found. No project `AGENTS.md` was found by the
  workspace glob.
- Classic-layout paper, ink and faces are defined per component; accent is
  passed through `TemplateSheet` (`src/templates/render.tsx:37-53`):
  Kumkum uses `#FBF6EA`/`#2A1D18`, Tiro Hindi/Martel
  (`src/templates/kumkum.tsx:9-12,23-31`); Akash uses
  `#FFFFFF`/`#1E2430`, Poppins/Hind (`src/templates/akash.tsx:8-12,18-28`);
  Saral uses `#F7F4EC`/`#2E3230`, Mukta for both
  (`src/templates/saral.tsx:10-14,20-29`); Mayur uses
  `#FFFDF9`/`#1F2A2B`, Eczar/Martel
  (`src/templates/mayur.tsx:9-15,20-23`); Paramparik uses
  `#FFF8EE`/`#2B1E16`, locale-specific Tiro/Mukta
  (`src/templates/paramparik.tsx:15-16,20-36,42-45`).
- The print routes iterate 1-based page numbers in `.print-sheet` wrappers
  (`src/app/print/[token]/page.tsx:30-40`,
  `src/app/print/sample/[slug]/page.tsx:46-57`). Ganesh Mangal's second
  page requires both page 2 and a theme with `twoPage`
  (`src/templates/devotional.tsx:221-240,288-296`). Adjacent sheets use
  `break-before: page` (`src/app/print/print.css:17-28`).

### Interfaces, state and orders

- `TemplateSheet` props are `data: Biodata`, `accent?: string`,
  `page?: 1 | 2` (default 1), `instanceId?: string` (default `x`),
  `frameSrc?: string`, and `lazyArtwork?: boolean` (default false)
  (`src/templates/render.tsx:21-36`). `ScaledSheet` takes
  `width: number`, `children: React.ReactNode`, `watermark?: string`,
  `shadow?: boolean`, `label?: string`, `responsive?: boolean` (default
  false) (`src/templates/render.tsx:70-84`).
- The editor registers seven panels: personal, work, family, horoscope,
  about, contact and photo (`src/components/editor/editor.tsx:25,267-275`).
  It measures all expected articles after fonts load
  (`src/components/editor/editor.tsx:134-148`); `overflowingPages` returns
  null when measurement is incomplete and otherwise compares against
  page height plus 2 (`src/lib/paid-editor.ts:15-18`). Review blocks
  payment on overflow or incomplete measurement
  (`src/components/review-pay.tsx:47-76,216-220`).
- `PRICE` is a private constant `{ minimal: 2900, standard: 4900,
  premium: 9900 }` in paise; `Collection` contains traditional, devotional,
  modern, minimal, premium, hindi and marathi
  (`src/templates/catalog.ts:15,35`). `TemplateDef.pages` is `1 | 2`
  (`src/templates/catalog.ts:19-33`).
- `createOrder(data: Biodata, accent: string | null)` resolves the template
  and stores its current `pricePaise` and biodata
  (`src/lib/orders.ts:13-35`). The order-create route validates schema,
  photo, publication rules and glyphs; returns `token`, `orderNumber`,
  `amount`, `razorpayOrderId`, and `keyId`
  (`src/app/api/orders/route.ts:15-62`). `orders` has id, orderNumber,
  token, templateSlug, docLocale, accent, pricePaise, status, Razorpay order
  and payment IDs, biodata, pdfStatus, pdfPath, downloadsUsed,
  downloadLimit, editsUsed, editLimit, createdAt, paidAt, expiresAt and
  deletedAt (`src/lib/db/schema.ts:18-52`).
- Paid orders use 14 days from `markPaid`; `eraseOrder` nulls biodata and
  removes known PDF files (`src/lib/orders.ts:10-11,56-64,120-127`).
  Sweep scheduling and any independent cleanup of unpaid orders are
  **UNVERIFIED**. Manual deletion uses the bearer token
  (`src/app/api/orders/[token]/route.ts:25-30`).
- Downloads render first and atomically consume an allowance for the exact
  paid, current revision after successful rendering
  (`src/app/api/download/[token]/route.ts:10-14,28-33`,
  `src/lib/orders.ts:68-95`). Webhook duplicate detection uses a unique
  provider/event index and `onConflictDoNothing`
  (`src/lib/db/schema.ts:74-87`,
  `src/app/api/payments/webhook/route.ts:34-46`).
- Print uses Playwright Chromium and waits for the print-ready signal
  (`src/lib/pdf.ts:17-35`); readiness waits for fonts and image decoding
  (`src/app/print/[token]/print-ready.tsx:14-33`). Fonts are provided via
  `next/font` and `templateFontClass` (`src/lib/fonts.ts:1-5,26-44,49-66`).
  `unsupportedGlyphs` is a script-range allow-list, not per-font cmap
  verification (`src/lib/glyphs.ts:1-7,24-35`).

### Environment and transition

- Chromium worked for the local fit and proof runs. Production hosting,
  runtime version, Chromium availability, sidecar support, storage
  configuration and memory limits remain **UNVERIFIED**; owner must supply
  hosting details. The local Docker CLI exists, but `docker version`
  returned exit 1 because the Docker Desktop Linux engine pipe was not
  found. Database-backed `npm run e2e` was not run.
- The artwork-reconciliation report explicitly asks for approval
  (`docs/superpowers/specs/2026-10-28-artwork-reconciliation-phase-1.md:1-3,79`);
  the current catalogue says the manifest-based system was retired
  (`src/templates/catalog.ts:263-264`). The Chitra plan and current frame
  registry both exist (`docs/superpowers/plans/2026-10-20-chitra-frames.md:1-11`,
  `src/templates/chitra-frames.ts:3-10,49`); its completion status is
  **UNVERIFIED**. `/showcase` and its loader still exist
  (`src/app/showcase/page.tsx:1-10`); whether this is the removed
  portfolio-3D work is **UNVERIFIED**. None was changed.

## Check results

`npm test`: 146 passed, 0 failed. `npm run typecheck`: exit 0.
`npm run lint`: no ESLint warnings or errors. `npm run fit`: 245 sample
template/locale combinations passed, with the coverage limitation above.
`npm run proofs`: 83 of 83 templates printed, with no rasterised-ornament
report (`scripts/proof-sheet.ts:44-60` defines the check).
