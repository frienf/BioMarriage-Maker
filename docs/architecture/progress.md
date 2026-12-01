# Kundli Phase 0 progress

## P0-1 — blocked (2026-11-19)

- Read: architecture, integration interfaces, engine audit, ADRs, validation
  plan, roadmap, decisions record, README, and earlier spec and plan.
- Commands: `git status --short --branch` — repository exists; branch `master`
  is one commit ahead of `origin/master`; numerous pre-existing changes and
  untracked files. `package.json` read — five requested checks are defined.
- Checks: `npm run dev`, `npm test`, `npm run typecheck`, `npm run lint`,
  `npm run fit`, `npm run proofs` — **NOT RUN**, stopped at workspace gate.
- Deviations: earlier plan describes a non-Git workspace
  (`docs/superpowers/plans/2026-11-13-kundali.md:35`); actual workspace is
  a dirty Git checkout. Earlier plan permits `npm ci` as a fallback
  (`docs/superpowers/plans/2026-11-13-kundali.md:99`) and baseline
  regeneration (`docs/superpowers/plans/2026-11-13-kundali.md:685`);
  the present Phase 0 instructions forbid dependency installs and baseline
  regeneration to make checks pass. The present instructions take precedence.
- Open question: should the uncommitted working tree be the authoritative
  baseline, or should the owner provide an approved clean checkout?

## P0-1 clean restart — blocked (2026-11-21)

- Surface: clean detached checkout `878b4e0` in the fresh worktree.
- Dev preflight: `npm run dev -- --port 3000` reached Ready; Next.js auto-edited
  `tsconfig.json` and generated `AGENTS.md`, so those generated changes were
  restored/removed before checks.
- Ran: `npm test` — `146` pass, `0` fail, `0` skipped.
- Ran: `npm run typecheck` — failed at `scripts/prepare-frames.ts:734` with
  `TS2503: Cannot find namespace 'sharp'`.
- Per Phase 0 stop rule, `npm run lint`, `npm run fit`, and `npm run proofs` were
  not run. No source or configuration fix was made.

## P0-1 clean restart — unblocked (2026-11-21)

- Fixed `scripts/prepare-frames.ts` to import Sharp's `OverlayOptions` as a
  named type; this is required by the installed Sharp typings.
- Updated `package.json` lint script from removed `next lint` to `eslint src`,
  preserving the repository's prior Next lint scope and excluding exploratory
  `reference/` and `scratch/` files.
- Replaced the temporary external `node_modules` junction with `npm ci` from
  `package-lock.json`; Next/Turbopack requires dependencies inside the
  worktree.
- Verification: `npm run build` passed with 284 static pages; `npm test` passed
  `146/146`; `npm run typecheck` passed; `npm run lint` passed; `npm run fit`
  passed all 249 template/locale cases; `npm run proofs` printed all 83
  templates.
- Generated `tsconfig.json`, `AGENTS.md`, `.next/`, and `proofs/` outputs were
  not retained as source changes.

## P1-1 — blocked at baseline gate (2026-11-22)

- Owner approval for P1 was recorded in `kundli-decisions-record.md` from the
  OpenCode session on 2026-11-22.
- Added the P1-1 domain tests and implementation: Kundali types, Zod schema,
  validation, labels, samples, and the optional `biodata.kundali` field.
- Targeted P1-1 tests: `15/15` passed.
- Restored the approved P0 baseline scripts and 248 reference PNGs into this
  fresh checkout; no new baseline was generated.
- `npm run baseline:diff`: **247/248 same**; known
  `dhanalakshmi.mr.p1.png` mismatch, `96` pixels, maximum channel delta `251`.
- Per the exact-comparison rule, P1-1 is paused. The wider P1-1 gates were not
  run after this red baseline check, and the mismatch was not changed or hidden.

## P1-1 — baseline gate fixed (2026-11-22)

- Root cause: the 96 changed pixels were the Next.js development-indicator SVG
  painting over the preserved baseline's lower-left dev-indicator shell; no
  Dhanalakshmi artwork or Marathi rendering differed.
- Updated `scripts/baseline-capture.ts` to freeze that SVG only for the
  contaminated `dhanalakshmi.mr` capture. The exact comparator and preserved
  baseline remain unchanged.
- `npm run baseline:diff`: **248/248 same**; `Baseline matches (248 images).`

## P1-1 — completed (2026-11-22)

- Renamed the P1-1 implementation and tests from the legacy `kundali` namespace
  to the approved `kundli` namespace; customer-facing English copy remains
  `Kundali`.
- Added the manual/computed domain types, schema, validation, localized labels,
  three samples, and optional `biodata.kundli`.
- Focused schema/label checks: **15/15 passed**. The computed-chart type now
  requires birth data at compile time, matching runtime validation.

## P1-2 — completed (2026-11-22)

- Added document planning and pricing in `src/templates/document.ts`.
- A Kundli adds one trailing page and the approved **₹29 / 2900 paise**
  add-on; standalone pricing uses the same amount.
- Document-plan checks: **6/6 passed**. Inputs remain immutable.

## P1-3 — completed (2026-11-22)

- Added pure North/South chart geometry, house/sign mapping, label packing,
  draw eligibility, and data-driven planet-table columns.
- Geometry checks: **9/9 passed**.

## P1-4 — completed (2026-11-22)

- Added the engine-free North and South SVG renderers, accessible chart names,
  localized planet table, page theme, fixed A4 Kundli page, dev-only sample
  route, and `npm run kundli:check`.
- The check covers North, South, and crowded Stellium samples in English,
  Hindi, and Marathi; long-name/place layout, label bounds/overlap, forbidden
  SVG elements, accessible names, and nine table rows.
- Browser checks: **9/9 passed**; nine proof screenshots were generated.
- Full verification: `npm test` **176/176**, `npm run typecheck`, `npm run lint`,
  and `npm run build` passed. `git diff --check` reported only existing
  Windows LF/CRLF normalization warnings.
- Preserved baseline: `npm run baseline:diff` **248/248 same**. No baseline
  image was regenerated or loosened.
- Code review found no critical issues. Retrograde legend rendering,
  Devanagari sign numerals, effective long-text checking, and crowded-label
  spacing were corrected before the final gates.

## P1-5 — completed (2026-11-22)

- Wired `documentPlan` and `priceFor` through the editor, print routes, and
  Kundali page rendering. The optional page remains trailing and template
  themed.
- Verification: `npm test` **181/181**, `npm run typecheck`, `npm run lint`,
  and `npm run build` passed. Preserved baseline remained **248/248 same**.

## P1-6 — completed (2026-11-22)

- Added the manual Kundali editor step with native checkbox, North/South
  settings, lagna selection, twelve keyboard-reachable house buttons, paired
  Rahu/Ketu movement, localized copy, and live preview.
- `npm run kundli:editor` passed at a 360px viewport, including touch-target,
  keyboard-focus, draft-persistence, rendered-chart, and review-page checks.

## P1-7 — completed (2026-11-22)

- Added order-boundary Kundali validation, `priceFor` persistence, trailing-page
  review rendering, and separate base/add-on/total price lines in all locales.
- Added four focused order-validation tests; final suite: `npm test`
  **185/185**, `npm run typecheck`, `npm run lint`, `npm run build`, and
  `git diff --check` passed. Baseline: **248/248 same**.
- Database E2E: **NOT RUN**. `npm run e2e` stops before the test runner because
  `.env.local` is absent (`node: .env.local: not found`), so the required
  Razorpay test secrets were unavailable. The P2 engine and computed-chart
  verification work remains pending its recorded approval gates.

## P0-2 — VedAstro source audit completed (2026-11-22)

- Inspected `VedAstro/VedAstro` at
  `4d14da8ae07560d5a4d8ba95ea6f5f5cf997e298` with a local shallow checkout.
  Root MIT licensing, SwissEphNet usage, mean/true node selection, Lahiri/Raman
  mappings, network-capable location code, and the Placidus house path are
  recorded in `docs/architecture/engine-audit.md`.
- Recommendation: keep **Plan A** and browser preview. VedAstro is an offline
  reference identity only; it must not be used as the production authority.
- The pinned checkout is not build-certified: tracked source references core
  calculation members whose definitions are absent from the inspected tree.
  P2 remains blocked pending owner approval and a separate source-completeness
  decision for the future reference runner.

## P2-1 — contract and orchestrator (2026-11-22)

- Implemented the proposed Plan A engine boundary in
  `src/lib/kundli/engine/contract.ts` and the server-side orchestration seam in
  `src/lib/kundli/server/orchestrator.ts`.
- The contract now provides `VedicEngine`, normalized birth/settings types,
  `EngineError`, SHA-256 `inputHash`, recursive `redact`, provenance and
  availability assembly. Unexpected engine failures are converted to safe,
  correlation-linked errors; order verification remains fail-closed until P2-6.
- Added thirteen contract tests in `tests/kundli-engine-contract.test.ts`,
  including deep-output privacy, malformed manual-order input, exact request
  validation, settings mismatch, sanitized-error, cancellation, strict-date,
  and node-opposition cases. The focused test, full `npm test` (**198/198**),
  `npm run typecheck`, and
  `npm run lint` pass. No engine dependency, calculation implementation,
  browser delivery, or user-facing feature flag wiring was added in P2-1.

## P2-2 — Plan A engine foundation (2026-11-22)

- Pinned `astronomy-engine` to **2.1.19** in `package.json` and
  `package-lock.json`. The pinned package is MIT-licensed, browser/Node
  compatible, has no runtime dependencies, and its official typings were
  checked for `GeoVector`, `Ecliptic`, `EclipticGeoMoon`, `SunPosition`, and
  `SiderealTime`.
- Added the single-import astronomy adapter at
  `src/lib/kundli/astronomy/adapter.ts`. Planet calls use aberration-corrected
  `GeoVector` followed by true ecliptic-of-date `Ecliptic`; Sun and Moon use
  `SunPosition` and `EclipticGeoMoon`.
- Added Plan A primitives under `src/lib/kundli/engine/ts/` for IANA local-time
  conversion, Lahiri convention glue, mean lunar nodes, ascendant, sign and
  nakshatra boundaries, and deterministic whole-sign D1 assembly. Historical
  sub-minute offsets are preserved through the normalized-input validator.
- `createPlanAEngine()` emits a provenance-free `kundli.chart.v1` D1 bundle.
  D1 is available; nodes, retrograde, D9, Panchang, Dasha, and moon-detail
  fields remain gated until their independent validation gates pass.
- `PLAN_A_ENGINE_VERSION` combines the exact Astronomy Engine package version
  with a SHA-256 content hash of the in-house Plan A rules modules. Unknown and
  approximate times are explicitly gated until P2-5 implements their documented
  uncertainty behavior; they do not produce midpoint charts.
- Added eight focused tests in `tests/kundli-engine-plan-a.test.ts`, including
  DST gaps/overlaps, historical zone data, equinox/new-moon and planet anchors,
  node and Lahiri checks, ascendant boundaries, capability gating, and
  deterministic bundle assembly.
  Full `npm test` now passes (**206/206**), with typecheck, lint, build, and
  `git diff --check` also passing.
- This does **not** approve P2, enable browser calculation, or claim P3 oracle
  validation. P2 remains `PENDING` in the decisions record.

## P2-3 — Plan A self-check canaries (2026-11-22)

- Added `src/lib/kundli/engine/self-check.ts` with a deterministic J2000
  canary fixture and a reusable `runSelfCheck()` runner.
- `createPlanAEngine().selfCheck()` now calculates the canary and verifies
  lagna, Sun, Moon, Rahu, and Ketu signs. Any calculation error or mismatch
  becomes the safe `ENGINE_SELF_CHECK_FAILED` error.
- Added a regression test proving the real canary passes and a deliberately
  wrong canary fails closed. P2-3 does not create an application startup
  wrapper; callers must run `selfCheck()` before admitting the engine.
- Focused Plan A tests pass (**9/9**); full `npm test` passes (**207/207**),
  with typecheck, lint, build, and `git diff --check` also passing.

## P2-4 — Lazy browser engine delivery (2026-11-22)

- Added `src/lib/kundli/client/load-engine.ts`, which dynamically imports the
  Plan A engine, runs `selfCheck()`, and resolves only the checked engine.
- Concurrent callers share one promise; failed loads are not cached. The
  loader has no server-orchestrator or Node-only imports, preserving the
  browser boundary.
- Added two loader tests for promise deduplication, self-check-before-resolve,
  and the browser-safe dynamic-import boundary. Full `npm test` passes
  (**209/209**), with typecheck, lint, build, and `git diff --check` passing.
- The editor does not reference the loader yet, so route bundle budgets and
  “load only when the step opens” are intentionally measured with P2-5 wiring.

## P2-5 — Calculate step (2026-11-22)

- Added a bundled local place list and capped prefix/contains search in
  `src/lib/kundli/client/places.ts`.
- Added the browser conversion boundary in `src/lib/kundli/client/chart.ts`
  and wired step 8 to calculate from the existing birth date/time plus the
  selected place and IANA zone.
- Computed charts show their engine flags in plain language and keep the
  existing preview read-only. Missing exact time, unknown place, or a failed
  local calculation leaves the biodata intact and offers manual entry.
- Added the calculate/manual mode UI and localized copy in all three document
  languages. Full `npm test` passes (**211/211**), with typecheck and lint
  passing. Production bundle measurement remains for the browser acceptance
  pass.

## P0-1 — resumed, blocked on interface correction (2026-11-19)

- `git switch -c feature/kundli` — created branch at committed checkout
  `878b4e0`; one excluded PDF remains untracked.
- Existing dev server: port 3000, Node process from this checkout; reused.
- `npm test` — 146 passed, 0 failed.
- `npm run typecheck` — exit 0.
- `npm run lint` — exit 0, 0 warnings or errors from ESLint.
- `npm run fit` — still running in background at the stop; result **UNVERIFIED**.
- `npm run proofs` — **NOT RUN**.
- Deviation: the prior plan's 0-based `PageSpec` default conflicts with the
  existing 1-based `TemplateSheet.page`; see `as-is-findings.md`.
- Open question: approve the proposed explicit 1-based to 0-based conversion?

## P0-1 — resumed after owner response (2026-11-19)

- Owner approved the proposed explicit 1-based to 0-based page conversion.
- P1 remains pending in `kundli-decisions-record.md:11`; this response does
  not approve a phase or change any owner-decision cell.
- Further code reads: `src/lib/pdf.ts`, `src/lib/pdf-download.ts`, and
  `src/app/api/download/[token]/route.ts` contradict the architecture's disk
  cache and restore-after-render descriptions; correction recorded at the top
  of `as-is-findings.md`.
- `npm run fit` — completion result **UNVERIFIED**; `npm run proofs` — **NOT RUN**.
- Open question: approve the proposed sequencing correction for later design?

## P0-1 — resumed after download-sequencing response (2026-11-19)

- Owner approved the proposed download-sequencing correction for later design.
- P1 remains pending; the response is not a phase approval.
- Catalogue count command (`node --experimental-strip-types -p ...`) — 83
  active templates, 245 template/locale pairs, 57 `CHITRA_FRAMES` entries.
- `npm run fit` — background completion result **UNVERIFIED**;
  `npm run proofs` — **NOT RUN**. P0-2 has not started.
- Instruction inventory: `.claude/launch.json` and one project TypeScript
  skill exist; `.opencode/`, root `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`
  were not found.

## P0-1 — fit result (2026-11-19)

- `npm run fit` — 245 of 245 template/locale combinations reported `ok`;
  0 overflow reports. Source inspection shows the check uses ordinary sample
  data rather than the fully filled biodata described in the README; full-data
  fit is **UNVERIFIED**. See `as-is-findings.md`.
- `npm run proofs` — 83 of 83 templates printed; no rasterised-ornament
  report. The command started before the fit-coverage discrepancy was identified.
- Open question: continue P0 while recording the existing fit coverage as
  sample-only, and defer stronger coverage to a later approved phase?

## P0-1 — resumed after fit-coverage response (2026-11-19)

- Owner approved continuing P0 with the fit check described as sample-only
  and stronger coverage deferred to a later approved phase.
- Existing gates: tests 146/146, typecheck 0 errors, lint 0 errors, fit
  245/245 sample combinations, proofs 83/83; no changes to the checks.
- Further checkout audit found an existing paid-order edit path omitted from
  P1-7 and the Kundli interfaces; see `as-is-findings.md`.
- Open question: approve the proposed paid-edit scope correction for later P1?

## P0-1 — resumed after paid-edit response (2026-11-19)

- Owner approved the proposed future P1 paid-edit scope correction.
- No phase approval was granted; P1 remains pending.
- Retention source audit: unpaid orders have no `expiresAt` assigned by
  `createOrder`, and the sweep does not select them by age. Other cleanup
  mechanisms **UNVERIFIED**. See `as-is-findings.md`.
- Open question: approve recording this as a privacy blocker and obtaining
  counsel's unpaid-order retention policy before any Kundli storage?

## P0-1 — resumed after retention response (2026-11-19)

- Owner approved the retention blocker and counsel-review approach.
- No retention or other production code changed; P1 remains pending.
- Catalogue audit: 83 active templates include 57 Chitra; 2 additional
  legacy slugs remain renderable but are absent from the requested baseline,
  fit and proofs loops. See `as-is-findings.md`.
- Open question: approve recording the legacy baseline gap and requiring
  separate legacy regression coverage before later layout wiring?

## P0-1 — resumed after legacy response (2026-11-19)

- Owner approved recording the legacy coverage gap and requiring separate
  regression coverage before later layout wiring.

## P0-1 — done (2026-11-19)

- Wrote `docs/architecture/as-is-findings.md`; recorded 5 owner-approved
  plan corrections and the unpaid-retention blocker.
- `npm test`: 146 passed, 0 failed. `npm run typecheck`: exit 0.
  `npm run lint`: exit 0. `npm run fit`: 245 sample combinations passed.
  `npm run proofs`: 83 of 83 templates; no rasterised-ornament report.
- `git status --short --branch`: `feature/kundli`; only the two audit
  documents changed, plus the previously excluded untracked PDF.
- `Get-Command docker`: CLI present. `docker version --format ...`:
  server result **UNVERIFIED** (command moved to background).
- Unverified: production hosting and Chromium, sweep scheduling, other
  unpaid-order cleanup, full-data fit, legacy pixel baseline, and
  database-backed e2e. See findings.

## P0-2 — blocked: network-capable input path (2026-11-19)

- `git clone --depth 1 https://github.com/VedAstro/VedAstro.git
  ..\kundli-audit\VedAstro` — exit 0, clone outside repository.
- `git rev-parse HEAD` — `4d14da8ae07560d5a4d8ba95ea6f5f5cf997e298`.
  `git log -1` — 2026-10-05T04:02:32+08:00.
- `git ls-files` project inventory — 22 `.csproj` files.
- Initial static `git grep` and source reads found timezone/place lookup
  paths that can invoke network-capable providers; see
  `engine-audit-findings.md`. No clone code was executed.
- Offline build and run **NOT DONE**: isolated environment not approved.
- Remaining audit and U1–U12 verdicts **UNVERIFIED**.
- Open question: continue static audit while excluding lookup helpers from
  any future wrapper and requiring an approved offline test?

## P0-2 — resumed after network-path response (2026-11-19)

- Owner approved continuing static inspection only, excluding lookup helpers
  from any future wrapper and requiring an approved offline test.
- No cloned code has been executed; input construction and offline operation
  remain unverified.
- Source grep for node, sidereal and topocentric flags: 4 node hits and
  4 sidereal hits. `Core.cs:3537-3538` uses Placidus in a house-calculation
  path, contradicting the proposed whole-sign convention.
- Open question: continue static audit while gating house outputs until a
  whole-sign mapping is specified and independently validated?

## P0-2 — resumed after house-system response (2026-11-19)

- Owner approved continuing static inspection while gating house outputs
  until the required mapping is specified and independently validated.
- `docker version --format '{{.Server.Version}}'` — exit 1: Docker Desktop
  Linux engine pipe not found. Database-backed e2e remains **NOT RUN**.
- Source dependency audit found 15 direct library package references.
  SwissEphNet 2.8.0.2's NuGet licence says GPL v2-or-later or Professional,
  whereas the architecture describes the current AGPL-or-Professional model;
  EPPlus 7.0.0-beta1 adds a PolyForm Noncommercial/commercial question.
  Exact application and extraction boundary are **UNVERIFIED**. Sources and
  URLs are recorded in `engine-audit-findings.md`.
- Open question: obtain counsel review of the exact versions and extraction
  boundary before any use, and continue the remaining static audit only?

## P0-2 — resumed after licence response (2026-11-19)

- Owner directed continuation of the static audit; version-specific counsel
  review remains open. No build, restore, installation or clone execution.
- Read-only NuGet licence-page requests: 15 direct library packages; 15
  responses HTTP 200. `Mime-Detective` has an additional custom restriction;
  HtmlAgilityPack's linked current MIT text is not pinned to the package
  version. Transitive licences remain **UNVERIFIED**.

## P0-2 — blocked: source completeness (2026-11-19)

- Tracked-C# declaration searches did not locate several core members
  referenced by the pinned checkout. The calculation project also excludes
  `calculators/**` and has no tracked files under that directory. The source
  may have another definition or generation mechanism; buildability was not
  tested. See `engine-audit-findings.md`.
- `CurrentDasa8Levels` conditionally assigns different year lengths to a
  shared calculation member; its declaration and runtime effects remain
  unverified. No cloned code was run.
- Open question: is this pinned public commit the intended complete source,
  and may the static audit continue while source completeness and Dasha
  reproducibility remain blockers?

## P0-2 — resumed after source-completeness response (2026-11-19)

- Owner directed continuation; this does not confirm source completeness or
  approve an engine. The source and Dasha reproducibility blockers remain open.
- Continue static inspection only; no build, restore or clone execution.
- Recorded partial output mappings, U1–U12 status and preliminary plan gates
  in `engine-audit-findings.md`; neither plan has passed. Located test projects
  and selected assertions without logging fixture values. Static searches
  located tracked XML files but no library-scoped ephemeris or native binary
  files; package contents and runtime behavior remain unverified.
- The audit is incomplete: exact source completeness, calculation-path
  network reachability, transitive licences, independent test provenance,
  and isolated reproducibility still need evidence. No owner approval or
  counsel verdict has been inferred.

## P0-2 — blocked: shared event state (2026-11-19)

- Additional static inspection found that `DasaPeriodsOld` calls a method
  which resets and returns a static event list under per-invocation locks.
  Cross-call interference and potential cross-request data exposure are risks,
  not reproduced runtime findings. See `engine-audit-findings.md`.
- Found a direct date/time-and-coordinates construction candidate; the
  resulting calculation path and offline behavior remain unverified.
- Open question: continue static audit while keeping the old Dasha/event path
  gated from shared use until its state isolation is addressed and tested?
  The intended complete source revision and isolated-run approval remain open.

## P0-2 — resumed after shared-state response (2026-11-19)

- Owner directed continuation under the proposed old Dasha/event path gate.
  This does not confirm the intended source revision or approve an isolated run.
- Static boundary review identified zero-value yoga handling and rounded D9
  table endpoints as validation questions; neither is a validated runtime
  result. Details and source lines are in `engine-audit-findings.md`.
- D9 and retrograde names were found in generated API metadata and call
  sites, not in located declarations; metadata alone does not close coverage.
- Rechecked all 15 direct NuGet licence pages: 15 HTTP 200 responses;
  expression and licence-file classifications remain as documented. This is
  not a transitive licence audit or counsel verdict.
- Recorded additional HTTP, blob and embedding surfaces, an assertion-free
  inspected Dasha test, and missing tracked root SDK pin/selected lockfile.
  Whether the calculation path reaches those surfaces is unverified.
- A source-reading tool response inadvertently displayed a public, hard-coded
  example date. No birth data was sent in a network request. Further source
  inspection must emit only sanitized line references or non-data snippets;
  no personal or example birth values are recorded in these audit documents.

## P0-2 — checked-in binary lead (2026-11-19)

- Owner asked to investigate missing source using a build and a tool called
  “Rea”. Static inventory found a checked-in `VedAstro.Library.dll`; a
  read-only string scan found several target member names. Hash, provenance
  limits and adjacent dependency metadata are in `engine-audit-findings.md`.
- No Rea or IL decompiler tool was identified; no new software installed, no
  clone binary loaded or executed, and no code decompiled. Names in the binary
  are not proof of definitions. Exact binary licensing and provenance remain
  open; the request does not waive counsel review.

## P0-2 — REA binary inspection (2026-11-19)

- REA became available after the previous entry. Its execution-free managed
  inspection confirms file-backed bodies for several missing calculation
  methods and identifies two D9 methods under different names. The binary hash,
  MVID, method tokens and evidence IDs are in `engine-audit-findings.md`.
- No C# was decompiled or restored, no software installed and no target
  executed. Full REA export was withheld because it includes unreviewed binary
  string literals; findings contain sanitized summaries only.
- Binary-to-source provenance, correctness, licence conditions, offline
  behavior and safe concurrency remain unverified. P1 remains pending.

## P0-2 — approved static ILSpy reconstruction (2026-11-19)

- Owner approved using a .NET decompiler, with Astronomy Engine as an
  alternative. Downloaded the NuGet-published standalone Windows ILSpy
  11.2.0.10050 to the external audit folder; package SHA-512 matched NuGet v2
  metadata. No project dependency or production file was changed.
- Decompiled eight selected methods to the external audit folder without
  executing the target DLL. Their output is inferred C#, not original or
  verified working source. REA metadata corroborates method identities.
- `DasaAtRange` reaches the binary's shared event-results path; the
  reconstructed retrograde method has a condition requiring boundary tests.
  The relevant gates remain closed. Details are in `engine-audit-findings.md`.
- No engine selection, counsel verdict, isolated runtime test or P1 approval
  is inferred from the owner's tool choice.

## P0 — Astronomy Engine candidate assessment (2026-11-19)

- Owner requested continuing with Astronomy Engine or VedAstro's astronomical
  source. Researched the existing Plan A option and compared it with the
  recovered SwissEphNet-based path; see `astronomy-engine-assessment.md`.
- Read-only npm and documentation requests identified candidate package
  version 2.1.19, its declared MIT licence, relevant exact-version API
  declarations and missing Kundli-specific work. No birth data was sent.
- No package installed, no working engine implemented, and no owner signature
  or counsel verdict inferred. Existing phase, validation and privacy gates
  remain unchanged.

## P0 — SwissEphNet REA inspection (2026-11-19)

- At the owner's request, inspected the bundled SwissEphNet DLL with REA
  without executing it. Recorded binary hash, MVID, assembly version,
  coverage, selected methods and internal call edges in
  `engine-audit-findings.md`.
- Reconstructed five selected internal methods using the previously approved
  external ILSpy tool. Static source shows conditional fallback paths and
  cached state; exact runtime ephemeris and correctness remain unverified.
- No target code was run and no recovered code was copied into the project.
  Existing licence, independent validation, privacy and phase gates remain
  open. REA's retained evidence was not fully exported because unscreened
  binary strings may contain sensitive material.

## P0 — PySwisseph and JHora static study (2026-11-20)

- The owner requested Swiss Ephemeris through PySwisseph for planetary
  positions, Lahiri sidereal output, and Jagannatha Hora charts as the
  compatibility reference. This is recorded as research direction, not a
  signed P2 approval or resolved license decision.
- Read current PySwisseph API documentation and pinned public source for
  `astro-skill` and `vedic-astrology-toolkit`; findings and immutable
  references are in `engine-audit-findings.md`. Main findings: sidereal
  calculation needs both Lahiri mode and `FLG_SIDEREAL`; check returned
  ephemeris flags per body; whole-sign house assignment is sign-distance
  arithmetic; D9 and other vargas require explicitly selected mappings; and
  Dasha year length changes dates.
- JHora's official v8.0 notes identify Swiss Ephemeris 2.02.01 / DE431 for
  Drik calculations and its feature list documents configurable varga and
  Dasha conventions. JHora is useful as requested reference output, but not
  an independent planetary ephemeris oracle when configured on that same
  Swiss basis. The version and settings must accompany future owner-provided
  reference outputs.
- PySwisseph's upstream license file is AGPL-3.0; `vedic-astrology-toolkit`
  is AGPL-3.0-or-later with additional terms, while `astro-skill` declares
  MIT but depends on PySwisseph. Counsel review remains required. No code was
  copied; no packages were installed; no engines or JHora were run; no
  chart inputs were sent or added to logs.
- P2 remains pending; this static study does not authorize Phase 1 or
  calculation integration.

## P0-2 — JHora static binary trace (2026-11-20)

- Continued the approved static-only audit. `innoextract` 1.9 was used to
  inspect the installer and extract only `jhora.exe` and `swedll32.dll`;
  Ghidra 12.2 inspected both PE files without executing them. Artifact hashes,
  call sites, evidence IDs and limitations are in `engine-audit-findings.md`.
- The executable statically imports and references Swiss Ephemeris calculation,
  ayanamsa, sidereal-mode, house and Julian-date APIs in the bundled DLL. This
  supports compatibility use only; it is not an independent planetary
  ephemeris oracle for a Swiss-based engine.
- Static analysis did not recover the active ayanamsa selection or ephemeris
  path/data, and does not prove runtime call reachability, offline operation,
  or licensing. No JHora, installer, or calculation engine was run; no chart
  inputs were sent or added to repository logs.
- Updated `kundli-validation-plan.md` with comparison constraints. The
  decision record's owner-decision and approval cells remain unchanged.
  P2/Phase 1 remain pending signed, dated owner approval; integration did not
  begin. Counsel, source provenance, offline verification, independent test
  provenance and isolated reproducibility remain open.
