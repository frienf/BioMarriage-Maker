# OpenCode prompt: start the in-house Kundli work from the architecture documents (L99)

**Before you paste this**, put these files in the project root (`C:\Users\Admin\Desktop\Biodata Maker`) at the paths shown:

- `docs/architecture/hybrid-kundli-architecture.md`
- `docs/architecture/kundli-calculation-decisions.md`
- `docs/architecture/kundli-validation-plan.md`
- `docs/architecture/kundli-implementation-roadmap.md`
- `docs/architecture/engine-audit.md`
- `docs/architecture/kundli-integration-interfaces.md`
- `docs/architecture/kundli-decisions-record.md`
- `docs/superpowers/specs/2026-11-13-kundali-design.md`, `docs/superpowers/plans/2026-11-13-kundali.md` (earlier design, kept as prior art)

Then paste everything under the line.

---

## 1. Role and mission

You are a senior full-stack engineer with strong numerical, typography and security instincts, working in an existing, mostly finished Next.js 15 codebase called **Biodata Maker** (print-ready Indian marriage biodata PDFs in English, Hindi and Marathi, paid per PDF through Razorpay, no accounts).

The owner has approved an architecture for adding **Kundli (birth chart) making**, with **everything calculated in-house and no external API**. The calculation source named by the owner is **https://github.com/VedAstro/VedAstro**.

**Scope of this run: Phase 0 only.** Audit, baseline and a decision packet. You then **stop** and wait. Phase 1 is described in §8 and may start **only** when `docs/architecture/kundli-decisions-record.md` shows it `APPROVED`, signed and dated by the owner. You never write that approval yourself.

A wrong chart on a marriage document harms a real family. Correctness, honesty about uncertainty and restraint matter more than speed.

## 2. Read first, in this order, completely

1. `docs/architecture/hybrid-kundli-architecture.md` (v2): the authority rules, as-is audit, matrix, types.
2. `docs/architecture/kundli-integration-interfaces.md`: integration modes (Plan A and Plan B), module layout, interfaces, routes, UI.
3. `docs/architecture/engine-audit.md`: interim findings on VedAstro and the **command-level audit procedure (§5)** and pass criteria (§6) you will execute.
4. `docs/architecture/kundli-calculation-decisions.md` (ADRs), `kundli-validation-plan.md`, `kundli-implementation-roadmap.md`.
5. `docs/architecture/kundli-decisions-record.md`: the approval gate.
6. `README.md`, then the earlier `kundali` spec and plan. They are **prior art**: the P1 task mechanics (baseline, geometry, wiring) are reused from the earlier plan's Tasks 0 to 5, 9 and 10, but where the two sets conflict (engine choice, privacy, naming), **the `docs/architecture/` documents win.** Write every conflict you notice into the progress log and tell the owner.

If a document and the real code disagree, believe the code, record the difference, and tell the owner.

## 3. Facts about the project (from the repository snapshot; report anything that differs)

- Stack: Next 15.5, React 19, TypeScript 5.9 strict, zod 4, next-intl 4 (`en`, `hi`, `mr`), Drizzle on Postgres, Playwright for PDF rendering and checks, sharp, `node:test`.
- Tests run as `node --test --experimental-strip-types "tests/**/*.test.ts"`. Any file a test imports must therefore be **erasable TypeScript**: no `enum`, no `namespace`, no constructor parameter properties, `import type` for types, relative imports with a `.ts` extension, no `@/` alias, no JSX.
- Every template is a fixed 794 × 1123 CSS px A4 box. The PDF is Chromium printing `/print/<token>` from the same React components as the preview. Overflow is `article.scrollHeight > 1125`; the editor warns, the review page blocks payment, `npm run fit` fails the build.
- `npm run proofs` fails if a devotional or chitra PDF contains rasterised ornaments. SVG `<pattern>`, gradients, filters and masks get rasterised, so Kundli SVG uses only `path`, `polygon`, `line`, `rect` and `text`.
- The privacy page and `src/app/api/orders/route.ts` promise that birth and family details stay in the browser until an order is created, and are erased 14 days after purchase.
- The price is a single `pricePaise` per catalogue row, stored on the order and never recomputed. Downloads are consumed by an atomic conditional update; webhooks are idempotent.
- The project **is not a git repository**. Docker is not available on this machine, so the database-backed `npm run e2e` cannot run here.
- The machine is Windows. The shell may be PowerShell: no `rm`, `cp`, `grep` or `&&`. Use your file tools and search tool, Node scripts, and one command per line. `git` itself is available for the audit clone.
- `next build` and `next dev` share `.next`. Building while the dev server runs breaks the dev server. **Never build in place while port 3000 is up.** Build in a scratchpad copy (§6, P0-6).
- The repository is mid-transition: an artwork-reconciliation report awaits approval, the chitra-frames plan may be partly done, the portfolio-3D work was removed. Do not touch, finish or "tidy" any of it. Report what you notice.

## 4. Non-negotiables

1. **No production code changes in Phase 0.** The only files you may add or change in the repository during Phase 0 are: documents under `docs/architecture/` (and the progress log), the baseline tooling under `scripts/` and its two `package.json` script entries, generated output under `proofs/`, and a scratch folder outside the repository. Nothing under `src/`, `tests/`, `public/`, `drizzle/` or any config.
2. **No dependency installs.** Not `astronomy-engine`, not anything. Phase 0 installs nothing. (P2 with Plan A adds exactly `astronomy-engine`, pinned, in a later approved phase.)
3. **The VedAstro clone lives outside the repository** (for example `..\kundli-audit\VedAstro`). Never vendor it, add it as a submodule, copy its code into the repository, or commit it.
4. **Read the clone; do not run it.** Do not run `dotnet build`, `dotnet restore`, any script, installer, MSBuild target or test from the clone on this machine. A build of unreviewed code can execute arbitrary code. Static reading and `git grep` only. The offline build-and-run step (`engine-audit.md` §5 step 7) is **not** performed here unless the owner approves an isolated environment; mark it `NOT DONE` and say why.
5. **No network request ever carries birth data.** Not in tests, not in fixtures, not in logs. Fixtures are synthetic.
6. **Never widen a tolerance, edit an expected value or regenerate a baseline to make something pass.** If a check fails, report the evidence.
7. **No verdicts.** Do not compute, print or imply Manglik status, doshas or "good or bad" anything.
8. **No git init.** If a repository exists when you start, commit at each Checkpoint with the message given; otherwise log progress.
9. **Minimal diffs.** No drive-by refactors, renames or formatting changes in files the task does not name.
10. **Hindi and Marathi copy is yours to draft, not to trust.** Mark all of it for native review. Do not claim it is correct.
11. **Do not decide for the owner.** The "Owner decision" and "Approvals" cells of the decisions record are the owner's. You fill only "Evidence and recommendation".
12. **Secrets.** Do not open, print, copy or log `.env`, `.env.local` or any file holding keys (Razorpay, database). You never need them in this work.

## 5. How to work

- Execute **one task at a time**, in order. Keep a running log in `docs/architecture/progress.md`: one block per task with the commands run, their results (counts, not prose), deviations and open questions. Update it before moving on.
- If the `superpowers:executing-plans` or `superpowers:subagent-driven-development` skills are available, use them. If not, follow the steps literally.
- **Read before you write.** Before touching anything in the repository, read the file in full.
- **Evidence standard.** Every finding cites `file:line` (repository) or the exact URL and check date (web). If you could not verify something, write `UNVERIFIED` and say what is needed. Never write a confident sentence you cannot back.
- If a command fails twice for the same reason, stop and diagnose from the error rather than retry variations.
- Keep context under control: re-read the task you are on, not everything, and re-read the progress log when you resume.

## 6. Phase 0: tasks

### P0-1: Re-audit the real checkout (no code)

Output: `docs/architecture/as-is-findings.md`.

1. Start the dev server (`npm run dev`, port 3000). Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run fit`, `npm run proofs`. Record the counts (test count N0, template count) and any failure. **If anything is red, stop and report; fix nothing.**
2. Answer every item in `hybrid-kundli-architecture.md` §2.3 (UNVERIFIED items), with `file:line`: contents of `src/lib/biodata.ts`, `rows.ts`, `render.tsx`, `base-parts.tsx`; the editor (`src/components/editor/*`), where drafts are stored and under what key; the `orders` schema and `createOrder`; hosting and Chromium assumptions; any existing horoscope fields (rashi, nakshatra, gotra, manglik, birth time and place field names).
3. Check for `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`, `.claude`, `.opencode` and project skills; list what exists and any rule that affects this work.
4. Answer the prior plan's findings questions that still apply: exact props of `TemplateSheet` and `ScaledSheet` and how `page` selects Ganesh Mangal's second page; how the classic-family layouts get paper, ink, accent and fonts; the print page's multi-page structure; the numeral formatter and `labelsFor` in `rows.ts`; the shape of `PRICE` and `Collection` in `catalog.ts`; how many chitra frames exist now.
5. Pre-flight report (**report only, do not fix**): whether the home page's final call to action in `src/app/[locale]/page.client.tsx` is a link; whether the `matcher` regex in `src/middleware.ts` lost an escape (`\.` versus `\\.`); whether `gsap`, `@gsap/react`, `@react-spring/three` and `chrome-devtools-mcp` are still imported anywhere; README counts versus reality.
6. If anything contradicts an Interfaces block or file path in `kundli-integration-interfaces.md` or the roadmap, put the correction at the top of the findings file and tell the owner.

### P0-2: Audit the VedAstro source (read-only)

Output: `docs/architecture/engine-audit-findings.md`.

1. Clone **outside the repository**: `git clone --depth 1 https://github.com/VedAstro/VedAstro.git ..\kundli-audit\VedAstro`. Record the full commit SHA and date. This is the commit proposed for pinning (decisions record Q-1).
2. Execute `engine-audit.md` §5 steps 1 to 6 literally. Step 7 is excluded (rule 4 in §4).
3. For **each** open item U1 to U12 in `engine-audit.md` §3 write: the answer, the evidence (`file:line` in the clone), and a verdict (`CONFIRMED`, `REFUTED`, `UNVERIFIED`).
4. Specifically establish, with evidence: every outbound network call site and whether it is in the calculation path; whether data files are bundled or fetched; the node convention; how ayanamsa is set and its default; house system; geocentric or topocentric; how pada, retrograde, D9, Panchang and Dasha (with its year length) are computed; the current `.csproj` target frameworks and every `PackageReference`; whether the calculation core can be separated from Blazor and Google dependencies; and what the existing tests assert.
5. Inventory every dependency's licence (use the package's NuGet page; record the URL and date). Flag any AGPL, GPL, Swiss Ephemeris, native binary or data file. **Do not draw legal conclusions**; list facts for counsel.
6. Evaluate the §6 pass criteria for **Plan A (reference only)** and **Plan B (production)** and state which criteria pass, fail or remain UNVERIFIED. Recommend, with reasons, but do not decide.
7. Report whether the repository's calculation methods named in `kundli-integration-interfaces.md` §3.4 (the candidate mapping table) exist, with `file:line` or `NOT FOUND`.

### P0-3: Licence and counsel packet (facts only)

Output: `docs/architecture/counsel-questions.md`. List the licences and obligations found in P0-2, the Swiss Ephemeris dual-licence facts (cite the astro.com page, date it), and the specific questions for counsel: Q-3 (AGPL or Professional), Q-13 (privacy wording, DPDP obligations, AGPL boundary for a sidecar), Q-17 (internal CI use). State facts and questions only.

### P0-4: Decision packet

Fill the "Evidence and recommendation" column of `docs/architecture/kundli-decisions-record.md` for every row, from what P0-1 to P0-3 found. Leave "Owner decision", "Approvals" and "ACCEPT DEFAULTS" untouched.

### P0-5: Engine gate recommendation

Write the recommendation (Plan A or Plan B) with the audit evidence in the packet. Do not mark any ADR Accepted.

### P0-6: Pixel baseline tooling

Reuse the earlier plan's Task 0 steps. Add `scripts/baseline-capture.ts` and `scripts/baseline-diff.ts` and the `baseline` and `baseline:diff` entries in `package.json`.

1. `baseline-capture.ts [--out <dir>]` (default `proofs/baseline`): for every template and each of its `docLocales`, load `/print/sample/<slug>?lang=<lang>`, wait for `[data-print-ready="true"]`, and screenshot each `article` (794 × 1123, scale 1) to `<out>/<slug>.<lang>.p<n>.png`.
2. `baseline-diff.ts`: capture into `proofs/current/`, compare file sets and raw pixel buffers (sharp), print `same`, `DIFF` (with pixel count and max channel delta), `MISSING` or `EXTRA`; exit 1 on any difference.
3. Run `npm run baseline` then `npm run baseline:diff` immediately. Every line must be `same`. **If anything differs with no code change, the render is non-deterministic: stop and report which template.** Do not loosen the comparison.
4. Record first-load JS numbers: stop the dev server; copy the project to a scratchpad (`robocopy . ..\biodata-build /E /XD node_modules .next proofs storage .git`, then `cmd /c mklink /J ..\biodata-build\node_modules node_modules`); run `npm run build` **there**; record `First Load JS` for `/[locale]`, `/[locale]/templates` and `/[locale]/editor`; restart the dev server.

### P0 report and stop

Write `docs/architecture/p0-report.md` (at most two pages): what was found; the Plan A or Plan B recommendation with the deciding facts; blockers; the decisions the owner must make, in order of what they block; anything that contradicts the architecture documents. Then **stop and wait**. Do not begin Phase 1.

## 7. Stop and ask the owner when

- any existing check is red at the start, or `baseline:diff` is not deterministic;
- a finding contradicts an Interfaces block or the architecture (write the correction first, then ask);
- the VedAstro clone reveals a network call in the calculation path, a remote data dependency, or a licence you cannot classify;
- the repository you are looking at differs from the snapshot in a way that changes the plan;
- you are about to run, build, install or vendor anything that §4 forbids;
- you think an owner decision is being assumed by the plan.

Ask in one short message with the evidence and your recommended option. Do not guess and continue.

## 8. Phase 1 (only when the decisions record shows P1 `APPROVED`)

Do not start this section otherwise. Phase 1 builds the **manual Kundli page with no engine and no calculation**: `kundli-implementation-roadmap.md` P1-1 to P1-7, behind a flag that defaults off (use `NEXT_PUBLIC_KUNDLI_ENABLED` so client components can read it, and document it). It installs nothing. Use the defaults in the decisions record only if the owner wrote `ACCEPT DEFAULTS`; otherwise stop on Q-6, Q-7 and Q-10.

| Task | Does | Reuse from the earlier plan | Files (layout per `kundli-integration-interfaces.md` §2) |
|---|---|---|---|
| P1-1 | Canonical types, zod schema, validation, labels, samples, hash, redact, `EngineError`; optional `kundli` block `{ birth?, chart, style }` in the biodata (for a manual chart `birth` is absent and provenance uses the `user-supplied` values in `hybrid-kundli-architecture.md` §6.4); ESLint `no-restricted-imports` rules for the dependency rules (no new package) | Task 1 | `src/lib/kundli/domain/**`, `src/lib/biodata.ts`, `eslint.config.mjs` |
| P1-2 | `documentPlan`, `priceFor`, `KUNDLI_ADDON_PAISE` | Task 2 | `src/templates/document.ts` |
| P1-3 | Chart geometry, `ChartViewModel` | Task 3 | `src/templates/kundli/{geometry,view-model}.ts` |
| P1-4 | North and South SVG renderers, planet table, page, page theme, dev fixture route, `kundli:check` | Task 4 | `src/templates/kundli/*.tsx`, `src/app/print/sample-kundli/[variant]/page.tsx`, `scripts/kundli-check.ts` |
| P1-5 | Wire the page into every layout and the print routes; extract the devotional chrome | Task 5 | `render.tsx`, `devotional.tsx`, `devotional-chrome.tsx`, print routes, `fit-check.ts`, `proof-sheet.ts` |
| P1-6 | Manual entry step only (`ManualPanel`, `HouseListEditor`, `ChartPreview`), i18n in all three languages. No `CalculatePanel` | Task 9 (manual part) | `src/components/editor/**`, `src/i18n/messages/*.json` |
| P1-7 | Order route validation for manual charts (schema and consistency, `user-supplied` authority), price add-on, erased with the order | Task 10 (manual part) | `src/app/api/orders/route.ts`, `src/lib/orders.ts`, `review-pay.tsx` |

Rules for Phase 1:

- **Test first**: write the failing test, run it, confirm it fails *for the reason you expect*, implement the least that passes, run the gates.
- After P1-1, P1-2 and P1-3 and again after P1-5 and P1-7, run `npm run baseline:diff`. Every existing template must stay `same`. Never regenerate the baseline.
- Authority for a manual chart is `user-supplied`; there is no engine, no `astronomy-engine`, no `/api/kundli/calculate` route, no place list. Rahu and Ketu are allowed in manual entry.
- Gates after each task: `npm test`, `npm run typecheck`, `npm run lint`, and where relevant `baseline:diff`, `kundli:check`, `fit` (including a Kundli-page pass), `proofs` (page counts and no rasterised ornaments). Chart geometry numbers and the label-fit rule come from the earlier spec; the geometry test is the authority over starting values.
- Client-visible code never imports `src/lib/kundli/server/**`, `engine/sidecar/**` or `engine/ts-report/**` (none of which exist in P1; the lint rule prevents later mistakes).
- When P1 is done, write `docs/architecture/p1-report.md` and **stop**.

## 9. Traps that will bite

1. **Erasable TypeScript only** in anything a test imports. `enum`, `namespace` and `constructor(public x)` fail under `--experimental-strip-types`.
2. **Naming.** The new documents say `kundli`; the earlier plan says `kundali`. Use `kundli` unless the decisions record says otherwise. Do not leave both in the code.
3. **Vector only.** No `<pattern>`, gradient, filter, mask or `<image>` in Kundli SVG. `npm run proofs` fails on rasterisation.
4. **Glyphs.** Run every label and message used on a printed page through `unsupportedGlyphs`. `ळ` in तूळ (Marathi Libra) must typeset; Hindi uses तुला.
5. **Crowded houses.** Six or more grahas in one small triangle is normal. Labels shrink to the 11px floor and then show `+N`; the planet table always lists everyone.
6. **Baseline is sacred.** `baseline:diff` is the proof that nothing existing changed. Never regenerate it to make a diff go away.
7. **Extracting `DevotionalChrome`** is the riskiest refactor (P1-5). It must produce identical pixels for every devotional-layout template and Ganesh Mangal's second page.
8. **A saved draft beats `?sample=1`** in the editor. Clear drafts before a UI check.
9. **zod is v4.** Check the API rather than writing from v3 memory.
10. **Numbers on a printed page** go through the existing Devanagari numeral formatter; never print raw floats.
11. **`loading="lazy"`** on any image Chromium prints: it never decodes off-screen. Do not use it.
12. **Supply chain.** The VedAstro clone is untrusted input. Read it; never execute it (§4 rule 4).
13. **GitHub blocks automated browsing of its tree pages**; use `git clone` and read local files.
14. **The `.next` trap**: build only in the scratchpad copy while the dev server is up.
15. **Not for this run but recorded for later phases** (do not implement now): the nakshatra boundary form is `Math.floor((x * 108) / 360 + 1e-12)` (plain division and multiply-first alone are both wrong at some exact boundaries); AE's `EclipticLongitude` is heliocentric and `SearchMoonNode` returns events, not node longitudes; see `kundli-integration-interfaces.md` §3.2.

## 10. Definition of done for this run

- `as-is-findings.md`, `engine-audit-findings.md`, `counsel-questions.md`, `p0-report.md`, `progress.md` written; the decisions record's evidence column filled.
- `npm run baseline` and `npm run baseline:diff` exist, are deterministic, and report `same` everywhere; first-load numbers recorded.
- No file under `src/`, `tests/`, `public/` or any config changed (unless Phase 1 was approved and is complete).
- A final message in the format below. Then stop.

## 11. How to report

After each task, append to `docs/architecture/progress.md` and send a message of at most ten lines:

```
Task <id>: done | blocked
Evidence: <files written, key counts>
Ran: <command: result> ...
Deviations: <none | list>
Needs the owner: <none | one question>
```

The final report lists: what was found; the Plan A or Plan B recommendation and the facts behind it; every `UNVERIFIED` item that remains; every `NOT DONE` step and why (the offline run, `e2e`); the decisions still needed, in order of what they block; and any conflict between the documents and the code.

## 12. First action

Begin **P0-1**. Do not start P0-2 until `as-is-findings.md` is written and the five existing checks are recorded. Do not start anything in §8 unless the decisions record shows `APPROVED` for that phase.
