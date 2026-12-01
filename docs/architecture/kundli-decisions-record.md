# Kundli: decisions and approvals record

**Purpose.** The only place where a phase is approved. An agent may start a phase only when its line below says `APPROVED` with a signature and date, written by the owner. An agent never edits the "Owner decision" or "Approvals" columns; it may fill the "Evidence and recommendation" column.
**Created:** 2026-11-14 **Owner:** ______________________

## 1. Phase approvals

| Phase | Scope | Status | Signed (owner) | Date |
|---|---|---|---|---|
| P0 | Audits, baseline scripts, decision packet. No production code, no new dependency | 'APPROVED'| owner | 2026-11-14 |
| P1 | Manual Kundli page, no engine (`kundli-implementation-roadmap.md` P1-1 to P1-7), behind a flag that defaults off | `APPROVED` |owner |2026-11-20 |
| P2 | Engine integration (Plan A or Plan B). Requires Q-1 commit, Q-2, Q-16, and Q-3 if Plan B | `APPROVED` |owner |2026-11-20 |
| P3 | Validation and oracles. Requires Q-8 and Q-9 for full gates | `APPROVED` |owner |2026-11-20 |
| P4 | Standalone Kundli Maker and paid report. Requires P3 gates G1 to G5 | `APPROVED` |owner |2026-11-20 |
| P5 | Deferred items | `PENDING`, each item separately | | |

To approve a phase, replace `PENDING` with `APPROVED`, then sign and date it.

## 2. Defaults

If the owner writes `ACCEPT DEFAULTS` here, the agent may use the default for every row marked "default" in §3 whose owner-decision cell is empty. Otherwise it must stop and ask.

`ACCEPT DEFAULTS:` ______ (write ACCEPT DEFAULTS, signature, date)

## 3. Decisions

| # | Decision | Default (if accepted) | Evidence and recommendation (agent may fill) | Owner decision |
|---|---|---|---|---|
| Q-1 | Which code is the calculation code, and which commit is pinned | VedAstro/VedAstro; **audit identity pin:** `4d14da8ae07560d5a4d8ba95ea6f5f5cf997e298` (2026-10-04 tip inspected). The checkout is not build-certified because referenced core definitions are absent from the tracked tree. | Source audit complete; use this SHA only as the offline reference identity, not as a production artifact. | |
| Q-2 | Preview calculation runs in the browser (needs the TypeScript engine) or on the server (one-line privacy copy change) | none; must be decided | Browser preview remains the recommendation: no birth-input request and no server CPU cost; Plan A is required. | |
| Q-3 | If Swiss Ephemeris is used: AGPL for the covered project, or a Professional License | none; counsel first | | |
| Q-4 | Default node convention | mean | VedAstro exposes a mean/true switch at `Library/Logic/Tools.cs:2404-2417`; Plan A should set mean explicitly rather than inherit its mutable global default. | |
| Q-5 | Dasha year length | 365.25 days | | |
| Q-6 | Default chart style | North | | |
| Q-7 | Add-on price and standalone price | ₹29 add-on (placeholder), ₹29 standalone | | |
| Q-8 | `pyswisseph` acceptable for generating oracle numbers (numbers only, nothing ships) | yes, subject to counsel | Not decided. JHora's observed calls into `swedll32.dll` mean its Swiss-backed positions cannot independently validate a Swiss-based candidate; counsel and the owner decision are still required. See `kundli-validation-plan.md` § “Static binary inspection constraints.” | |
| Q-9 | Astrologer reference charts (10 or more, with settings) supplied | none; owner must supply | | |
| Q-10 | Spelling and namespace | `kundli` | | |
| Q-11 | Production host: can it run a sidecar container and Chromium; memory limits | none; must be answered if Plan B | | |
| Q-12 | Standalone v1 report sections | D1, D9, Panchang, Dasha (matching and dosha excluded) | | |
| Q-13 | Counsel: privacy wording, DPDP obligations, AGPL boundary for a sidecar | none; counsel | | |
| Q-14 | Who performs native review of Hindi and Marathi | none; owner | | |
| Q-15 | Place list | hand-checked seed only | The larger GeoNames list is acceptable in Plan A if bundled with attribution; it avoids VedAstro's network-backed location manager. | |
| Q-16 | Plan A (TypeScript engine in production, VedAstro as offline reference) or Plan B (VedAstro in production) | Plan A | Recommended. VedAstro uses SwissEphNet, has network-capable location/data surfaces, mutable global settings, and a Placidus house path that conflicts with the product's whole-sign rule. | |
| Q-17 | Counsel: internal, non-distributed CI use of Swiss Ephemeris through the reference runner | none; counsel | Still required. The source is MIT, but the Swiss Ephemeris dependency has a separate licensing boundary. | |
| Q-18 | Supported birth-year range | 1900 to present; others manual-only | Keep the proposed range; this is a product input policy independent of VedAstro's broader historical capabilities. | |
| Q-19 | Paid report extras computed on first download or at payment confirmation | first download | | |
| Q-20 | Plan B only: .NET runtime, who maintains the wrapper, hosting | none; only if Plan B | | |

## 4. Change log

| Date | Who | Change |
|---|---|---|
| 2026-11-14 | prompt author | Template created |
| 2026-11-20 | agent | Added static JHora evidence and recommendations only; owner-decision and phase-approval cells unchanged. |
