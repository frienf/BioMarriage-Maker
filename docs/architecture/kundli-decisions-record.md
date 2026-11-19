# Kundli: decisions and approvals record

**Purpose.** The only place where a phase is approved. An agent may start a phase only when its line below says `APPROVED` with a signature and date, written by the owner. An agent never edits the "Owner decision" or "Approvals" columns; it may fill the "Evidence and recommendation" column.
**Created:** 2026-11-14 **Owner:** ______________________

## 1. Phase approvals

| Phase | Scope | Status | Signed (owner) | Date |
|---|---|---|---|---|
| P0 | Audits, baseline scripts, decision packet. No production code, no new dependency | **AUTHORISED** by the 2026-11-14 OpenCode prompt | n/a | 2026-11-14 |
| P1 | Manual Kundli page, no engine (`kundli-implementation-roadmap.md` P1-1 to P1-7), behind a flag that defaults off | `PENDING` | | |
| P2 | Engine integration (Plan A or Plan B). Requires Q-1 commit, Q-2, Q-16, and Q-3 if Plan B | `PENDING` | | |
| P3 | Validation and oracles. Requires Q-8 and Q-9 for full gates | `PENDING` | | |
| P4 | Standalone Kundli Maker and paid report. Requires P3 gates G1 to G5 | `PENDING` | | |
| P5 | Deferred items | `PENDING`, each item separately | | |

To approve a phase, replace `PENDING` with `APPROVED`, then sign and date it.

## 2. Defaults

If the owner writes `ACCEPT DEFAULTS` here, the agent may use the default for every row marked "default" in §3 whose owner-decision cell is empty. Otherwise it must stop and ask.

`ACCEPT DEFAULTS:` ______ (write ACCEPT DEFAULTS, signature, date)

## 3. Decisions

| # | Decision | Default (if accepted) | Evidence and recommendation (agent may fill) | Owner decision |
|---|---|---|---|---|
| Q-1 | Which code is the calculation code, and which commit is pinned | VedAstro/VedAstro (named 2026-11-13); **commit to be pinned by the P0-2 audit** | | |
| Q-2 | Preview calculation runs in the browser (needs the TypeScript engine) or on the server (one-line privacy copy change) | none; must be decided | | |
| Q-3 | If Swiss Ephemeris is used: AGPL for the covered project, or a Professional License | none; counsel first | | |
| Q-4 | Default node convention | mean | | |
| Q-5 | Dasha year length | 365.25 days | | |
| Q-6 | Default chart style | North | | |
| Q-7 | Add-on price and standalone price | ₹29 add-on (placeholder), ₹29 standalone | | |
| Q-8 | `pyswisseph` acceptable for generating oracle numbers (numbers only, nothing ships) | yes, subject to counsel | | |
| Q-9 | Astrologer reference charts (10 or more, with settings) supplied | none; owner must supply | | |
| Q-10 | Spelling and namespace | `kundli` | | |
| Q-11 | Production host: can it run a sidecar container and Chromium; memory limits | none; must be answered if Plan B | | |
| Q-12 | Standalone v1 report sections | D1, D9, Panchang, Dasha (matching and dosha excluded) | | |
| Q-13 | Counsel: privacy wording, DPDP obligations, AGPL boundary for a sidecar | none; counsel | | |
| Q-14 | Who performs native review of Hindi and Marathi | none; owner | | |
| Q-15 | Place list | hand-checked seed only | | |
| Q-16 | Plan A (TypeScript engine in production, VedAstro as offline reference) or Plan B (VedAstro in production) | Plan A | | |
| Q-17 | Counsel: internal, non-distributed CI use of Swiss Ephemeris through the reference runner | none; counsel | | |
| Q-18 | Supported birth-year range | 1900 to present; others manual-only | | |
| Q-19 | Paid report extras computed on first download or at payment confirmation | first download | | |
| Q-20 | Plan B only: .NET runtime, who maintains the wrapper, hosting | none; only if Plan B | | |

## 4. Change log

| Date | Who | Change |
|---|---|---|
| 2026-11-14 | prompt author | Template created |
