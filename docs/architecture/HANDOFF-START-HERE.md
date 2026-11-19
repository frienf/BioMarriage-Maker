# Delegating the Kundli work to OpenCode: start here

**Date:** 2026-11-14 **For:** the owner (you), not for OpenCode
**What this is:** a step-by-step guide to hand the Kundli work to OpenCode safely, check what it did, and approve each phase.

## 1. What you are delegating

You are delegating **in phases**, and OpenCode may only do the phase you have approved.

| Phase | What OpenCode does | Writes production code? | Starts when |
|---|---|---|---|
| **P0** | Re-audits your repository, audits the VedAstro source (read-only), checks licences, prepares the decision packet, builds the pixel-baseline tooling | **No** | Now (this guide) |
| **P1** | Builds the manual Kundli page (no calculation engine), behind a flag that is off by default | Yes | After you sign P1 in the decisions record |
| **P2** | Engine integration (Plan A or Plan B) | Yes | After you decide Plan A or B and sign P2. **Its prompt is written after P0**, because it depends on the audit |
| **P3 to P5** | Validation, standalone Kundli Maker and paid report, deferred items | Yes | One approval each |

**This run is P0 only.** OpenCode finishes P0, writes a report, and stops. It cannot approve itself into P1.

## 2. What is in the package

| File | Purpose | Who reads it |
|---|---|---|
| `docs/prompts/2026-11-14-kundli-architecture-opencode-prompt.md` | **The prompt you paste into OpenCode** | OpenCode (you paste it) |
| `docs/architecture/kundli-decisions-record.md` | The approval gate and your decisions | You write; OpenCode only reads |
| `docs/architecture/hybrid-kundli-architecture.md` | Architecture: as-is, matrix, types, privacy, capacity | OpenCode |
| `docs/architecture/kundli-integration-interfaces.md` | Integration modes (Plan A and B), module layout, interfaces, routes, UI | OpenCode |
| `docs/architecture/engine-audit.md` | What is known about VedAstro, and the exact audit procedure | OpenCode |
| `docs/architecture/kundli-calculation-decisions.md` | 13 decision records | OpenCode, counsel |
| `docs/architecture/kundli-validation-plan.md` | 25 named fixtures, oracles, budgets, 12 release gates | OpenCode |
| `docs/architecture/kundli-implementation-roadmap.md` | Phases, tasks, rollback, 20 open questions | You and OpenCode |
| `docs/architecture/HANDOFF-START-HERE.md` | This guide | You |
| `docs/superpowers/specs/…kundali-design.md`, `plans/…kundali.md`, `prompts/…kundali-opencode-prompt.md` | Earlier design. **Superseded in part** (marked at the top). Kept as prior art for P1 | OpenCode (P1 mechanics only) |
| `install-docs.ps1` | Copies the documents into your project | You |
| `verify-no-code-changes.ps1` | Lists any file OpenCode changed outside what the phase allows | You |

## 3. One-time setup (about 10 minutes)

**3.1 Install the documents.** Unzip the package, for example to `Desktop\kundli-handoff`. Open PowerShell:

```
cd "$HOME\Desktop\kundli-handoff"
powershell -ExecutionPolicy Bypass -File .\install-docs.ps1 -ProjectRoot "C:\Users\Admin\Desktop\Biodata Maker"
```

It copies everything under `docs\` into your project, and keeps a `.bak-<time>` copy of any existing file it would change. (If you prefer, copy the `docs` folder by hand.) The scripts were written without a PowerShell available to test them here, so read the output; if one errors, copy the files by hand and tell me.

**3.2 Check the machine.**

| Need | How to check | Note |
|---|---|---|
| Node 22.6 or newer | `node -v` | The repo's tests need it |
| Dependencies installed | `Test-Path "C:\Users\Admin\Desktop\Biodata Maker\node_modules"` | If false, run `npm install` yourself |
| Chromium for Playwright | `npm run pdf:install` (once) | Needed for `fit`, `proofs` and the baseline |
| `git` | `git --version` | Used only to clone the VedAstro code |
| Docker | not needed | Not available on this machine; the offline run is skipped |
| .NET SDK | **do not install** | OpenCode must not build or run the VedAstro code |

**3.3 Protect secrets.** OpenCode never needs `.env.local` (Razorpay and database keys). The prompt tells it not to open it. If your OpenCode setup allows file-access rules, deny `.env*`.

**3.4 Strongly recommended before Phase 1 (not needed for P0): put the project under git.** You have no repository, so there is no way to see a diff of OpenCode's work. Run this yourself after confirming `.gitignore` lists `node_modules`, `.next`, `storage` and `.env.local`:

```
cd "C:\Users\Admin\Desktop\Biodata Maker"
git init
git add -A
git commit -m "Baseline before Kundli Phase 1"
```

OpenCode is forbidden to run `git init` itself, but once you have a repository it will commit at each checkpoint.

## 4. Launch OpenCode (Phase 0)

**4.1 Terminal A: the dev server (leave it running).**

```
cd "C:\Users\Admin\Desktop\Biodata Maker"
npm run dev
```

**4.2 Note the time.** You need it to check what changed. For example: `2026-11-14 18:30`.

**4.3 Terminal B: OpenCode.** Start OpenCode the way you normally do, with `C:\Users\Admin\Desktop\Biodata Maker` as the working directory. Choose the strongest long-context coding model you have configured. Start a **fresh session**.

**4.4 Paste the prompt.** Open `docs\prompts\2026-11-14-kundli-architecture-opencode-prompt.md`. Copy **everything below the horizontal line** (from `## 1. Role and mission` to the end). Paste it and send.

**Optional tight control.** To make OpenCode wait after every task, add this line at the end of what you paste:

> After you send each task report, stop and wait for me to reply "continue".

Without it, OpenCode runs P0-1 to P0-6 in sequence, pausing only where the prompt says to stop and ask.

## 5. What you should see

1. **P0-1** first: it runs `npm test`, `typecheck`, `lint`, `fit` and `proofs` and reports the counts. If any is red it stops and tells you; that is correct behaviour, not a failure.
2. It writes `docs/architecture/as-is-findings.md`.
3. **P0-2:** it clones VedAstro to `..\kundli-audit\VedAstro` (a folder **next to** your project, not inside it) and reads it with `git grep`. It does not build or run it.
4. **P0-3 to P0-5:** `engine-audit-findings.md`, `counsel-questions.md`, evidence filled into the decisions record, and a Plan A or Plan B recommendation.
5. **P0-6:** it adds `scripts\baseline-capture.ts`, `scripts\baseline-diff.ts` and two `package.json` script lines, runs the baseline twice to prove it is deterministic, and records first-load sizes from a **copy** of the project (`..\biodata-build`).
6. It writes `docs/architecture/p0-report.md` and **stops**.

Each task ends with a message of at most ten lines in a fixed format (done or blocked, evidence, commands, deviations, one question).

## 6. If OpenCode goes off script

| Symptom | Send this |
|---|---|
| It starts writing code under `src\` | `Stop. You are outside the authorised scope. Phase 0 allows only documents under docs/architecture/, the baseline scripts, proofs/ output and a scratch clone outside the repository. List every file you changed or created in this session and wait for my instruction. Do not revert or delete anything yet.` |
| It tries `dotnet build`, `npm install` or `git init` | `Stop. That is forbidden by section 4 of the prompt. Do not run it. Tell me what you were trying to establish and propose a read-only way.` |
| It says "I could not access GitHub" | `Use git clone and read the local files. GitHub's tree pages block automated browsing; git clone is the intended route.` |
| It guesses an answer | `Cite file:line or mark it UNVERIFIED. Do not state anything you cannot evidence.` |
| The session resets or loses context | `Resume. Read docs/architecture/progress.md and docs/prompts/2026-11-14-kundli-architecture-opencode-prompt.md (sections 1 to 5 and the phase you are in). State which tasks are done, which is in progress and the next step. Do not redo finished tasks. Continue.` |

## 7. Review checklist for the P0 result (about 30 minutes)

**7.1 Prove nothing forbidden changed.** In PowerShell:

```
cd "$HOME\Desktop\kundli-handoff"
powershell -ExecutionPolicy Bypass -File .\verify-no-code-changes.ps1 -ProjectRoot "C:\Users\Admin\Desktop\Biodata Maker" -Since "2026-11-14 18:30" -Phase P0
```

Use the time you noted. Expected result: **no `UNEXPECTED` lines.** The script flags any change to `package-lock.json` (which would mean an install happened) and tells you to eyeball `package.json` (only two new script lines should appear). With git set up you can instead run `git status` and `git diff`.

**7.2 Prove the baseline is real.** With the dev server running:

```
cd "C:\Users\Admin\Desktop\Biodata Maker"
npm run baseline:diff
```

Every line must say `same`.

**7.3 Spot-check the audit.** Open `docs\architecture\engine-audit-findings.md`. Pick three findings and verify each by opening the cited file and line in `..\kundli-audit\VedAstro`. A finding without a `file:line` should say `UNVERIFIED`. The commit SHA must be recorded.

**7.4 Read `p0-report.md` first** (two pages). It states the Plan A or Plan B recommendation and what blocks you.

**7.5 Red flags.** Any file changed under `src`, `tests` or `public`; `package-lock.json` changed; the VedAstro folder inside your project; a confident claim about the node convention or network calls with no `file:line`; any legal conclusion in `counsel-questions.md` (it must contain facts and questions only).

## 8. Your decisions (do these while or after OpenCode works)

Open `docs\architecture\kundli-decisions-record.md`. OpenCode fills the "Evidence and recommendation" column; **you** fill "Owner decision". In this order:

| Order | Row | Why first |
|---|---|---|
| 1 | Q-16 Plan A or Plan B | Decides Phase 2 entirely |
| 2 | Q-2 where preview calculation runs | Decides the privacy copy |
| 3 | Q-3, Q-13, Q-17 | Send `counsel-questions.md` to counsel now; answers take the longest |
| 4 | Q-9 | Start gathering 10 or more astrologer charts, with their settings; Phase 3 cannot finish without them |
| 5 | Q-1 | Confirm the commit OpenCode proposes to pin |
| 6 | Q-4 to Q-7, Q-10, Q-15, Q-18, Q-19 | Each has a default. Write `ACCEPT DEFAULTS` with your signature and date to take them all |
| 7 | Q-14 | Name your Hindi and Marathi reviewers |

**To approve Phase 1,** edit its row in section 1 of the record, for example:

```
| P1 | Manual Kundli page, no engine … | `APPROVED` | Your Name | 2026-11-20 |
```

OpenCode will not start P1 until it sees that.

## 9. Launching Phase 1

Do §3.4 (git) first. Then, in OpenCode (new or existing session), send:

```
The owner has approved Phase 1 in docs/architecture/kundli-decisions-record.md.
1. Re-read that file and confirm in one line which approvals and defaults it shows. If P1 is not APPROVED with a signature and date, stop.
2. Re-read docs/prompts/2026-11-14-kundli-architecture-opencode-prompt.md sections 4, 5, 8 and 9, and docs/architecture/progress.md.
3. Execute P1-1 to P1-7 in order under those rules: one task at a time, test first, run baseline:diff where section 8 says, report in the ten-line format.
4. Stop when P1 is done and write docs/architecture/p1-report.md.
```

Then review with the same method as §7: run `verify-no-code-changes.ps1 ... -Phase P1`, `git diff`, and run `npm test`, `npm run typecheck`, `npm run lint`, `npm run baseline:diff`, `npm run fit` and `npm run proofs` yourself. Print the Kundli page of three templates on real paper (inkjet and laser) and ask your Hindi and Marathi reviewers to check every label.

## 10. Phases 2 to 5

Do not start them from this package. Come back with `p0-report.md` and your signed decisions record, and the **Phase 2 prompt** will be written for the plan you chose (A or B), because Phase 2 differs completely between them.

## 11. Rules of delegation

1. **One phase per session.** Start a fresh session for each phase.
2. **Nothing moves forward without your signature** in the decisions record.
3. **Evidence over confidence.** Every finding has `file:line`, a URL with a date, or the word `UNVERIFIED`.
4. **Never accept "tests pass" without running them.** Run the gate commands yourself.
5. **Never let it regenerate the baseline** to make a diff disappear.
6. **Hindi and Marathi text is a draft** until a native reader signs it off.
7. **No legal conclusions from OpenCode.** Counsel decides the Swiss Ephemeris path, the privacy wording and the AGPL boundary.
8. If you are unsure whether something is in scope, the prompt's answer is: stop and ask.

## 12. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| `npm run baseline:diff` shows `DIFF` right after `baseline` with no code change | Non-deterministic render (an animation or a date). OpenCode must report which template; do not loosen the comparison |
| `fit`, `proofs` or the baseline fail to connect | The dev server (Terminal A) is not running on port 3000 |
| Pages render but buttons do nothing | A `next build` ran while the dev server was up (they share `.next`). Stop the server, delete `.next`, restart |
| PowerShell says `&&` is not a valid statement separator | Older PowerShell. Run one command per line or use `;` |
| Paths with spaces fail | Quote them: `"C:\Users\Admin\Desktop\Biodata Maker"` |
| The install script is blocked | Use `powershell -ExecutionPolicy Bypass -File …` as shown, or copy the `docs` folder by hand |
| `git clone` of VedAstro is slow or fails | Check the network; the repository is large. `--depth 1` is already used |
| OpenCode asks to install the .NET SDK | Decline. The audit is read-only by design |

## 13. What is verified and what is not

- **Verified from public pages (dated in the documents):** VedAstro's MIT licence and stale NuGet and Docker artifacts, its Swiss Ephemeris dependency, Astronomy Engine's API shape and limits, the Swiss Ephemeris dual licence.
- **Not verified:** VedAstro's source (GitHub blocked automated access, so the audit is yours to run through OpenCode), your repository's internals (the documents come from the snapshot you shared), whether the PowerShell helpers run (no PowerShell here), and the Mermaid diagrams (not render-tested).
- **Needs people, not tools:** counsel (licence path, privacy wording), 10 or more astrologer charts, and native Hindi and Marathi review.
