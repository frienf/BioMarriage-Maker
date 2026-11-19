# Engine audit (P0-2): VedAstro/VedAstro, interim findings

**Date:** 2026-11-14 **Status:** INTERIM. Public metadata only. The source was **not read.**
**Subject:** https://github.com/VedAstro/VedAstro (the owner's named calculation code)
**Feeds:** ADR-002 (engine selection), `kundli-integration-interfaces.md`, roadmap P0-2 and P0-5

## 1. Method and limits

- GitHub's `tree/master` page refuses automated access (robots), and my shell has no network, so **I could not read, clone or build the repository**. Source-level questions (network calls, node convention, ayanamsa default, tests) remain open and need a local clone (§5).
- What I did read: the repository root page, NuGet package pages (`VedAstro.Library`, `SwissEphNet`), the Docker Hub page for `vedastro/api`, a GitHub discussion, PyPI release pages, GitHub topic listings, and the Swiss Ephemeris licence page.
- Third-party commentary (a developer-blog analysis, a competitor's comparison page) is noted where used and given low weight.

## 2. Verified from public pages

| # | Finding | Source (checked 2026-11-14) |
|---|---|---|
| V1 | Repository is C#, MIT licensed. The NuGet package also declares MIT | GitHub root page; NuGet `VedAstro.Library` |
| V2 | The repository shows recent activity: topic listings show it updated in August and October 2026 | GitHub topic listings (third-party snapshots) |
| V3 | `VedAstro.Library` 1.2.0 was last published **22 March 2023**; about 1.6K total downloads; targets **net7.0** | NuGet |
| V4 | Library dependencies: `SwissEphNet` ≥ 2.8.0.2, `Google.Apis`, `Google.Apis.Auth`, `Google.Apis.Calendar.v3`, `Microsoft.AspNetCore.Components.WebAssembly` 6.0.11, `Microsoft.JSInterop`, `Microsoft.Extensions.Caching.Memory`, `ByteSize` | NuGet |
| V5 | Astronomical calculation is credited to Swiss Ephemeris through SwissEphNet | NuGet README |
| V6 | SwissEphNet describes itself as a .NET port with bindings to the C library, tracks Swiss Ephemeris releases up to 2.06.00, and carries a reminder about the dual licence | NuGet `SwissEphNet` |
| V7 | Swiss Ephemeris is dual-licensed (AGPL or Professional); the choice must be made before distribution and before a public service using it is activated | astro.com |
| V8 | Docker Hub image `vedastro/api`: 482.3 MB, **last updated over three years ago** | Docker Hub |
| V9 | A 2025 comment on a project discussion says the Docker image "kinda works but is limited" and lacks Python calculate methods | GitHub discussion |
| V10 | Maintainer design notes: calculation is done on an API server, not in the browser, because a full parallel computation took about 1 GB RAM and 30% CPU on a Xeon (an old note, not a benchmark) | NuGet README, Docker Hub text |
| V11 | The same notes say one event-data XML file lives "online in VedAstro Azure storage for use by API", which suggests a runtime dependency on remote data in the hosted design | Docker Hub text (README mirror) |
| V12 | A third-party analysis describes the codebase as a 17-project solution | developer-blog analysis (low weight) |

## 3. Not verified (need source access)

| # | Open question | Why it matters |
|---|---|---|
| U1 | Every outbound network call site in the calculation path (location search, time zones, storage, telemetry) | "All in-house" must be mechanically true |
| U2 | Whether data files (XML) are bundled or fetched from remote storage at runtime | V11 |
| U3 | Rahu and Ketu convention (mean or true) | Gates node display |
| U4 | Ayanamsa default and how it is set per call | The hosted docs disagree |
| U5 | House system, geocentric or topocentric setting, apparent or true | Consistency rule |
| U6 | How pada, retrograde, D9, Panchang, Dasha (and its year length) and dosha rules are computed | Coverage and validation |
| U7 | Current `.csproj` files of the repository (the NuGet package is from 2023 and may differ) | Target framework, real dependency list |
| U8 | Whether SwissEphNet bundles native binaries, and under what licence | Licence boundary, deployment |
| U9 | Whether Swiss Ephemeris runs in Moshier mode or needs ephemeris data files | Deployment and accuracy |
| U10 | Existing tests and what they treat as truth | Characterisation baseline |
| U11 | Determinism and memory and CPU on our fixtures | Sidecar sizing |
| U12 | Whether the calculation core can be built without the Blazor and Google dependencies | Extraction effort |

## 4. What the findings change

| Finding | Effect on the design |
|---|---|
| V3 and V4 | **The NuGet package is not a usable production artifact.** It is three years stale, targets an out-of-support .NET 7 (verify against Microsoft's lifecycle), and drags in Google OAuth and Calendar libraries and Blazor WebAssembly. Any use means building from a **pinned source commit**. |
| V4 | Google and Blazor dependencies are compiled in even if unused, which raises the audit surface for hidden network calls (U1) and means **egress must be denied at the network level**, not trusted to code. |
| V8 and V9 | The self-hosted Docker image is **not a viable path** as published. A container would be built from source. |
| V10 and V11 | A server-side runtime is the maintainers' own design, and remote data fetching is possible. **Running VedAstro in the browser (Blazor WASM) is rejected.** |
| V5 to V7 | Running VedAstro's calculations in production on our servers makes **us** the operator of a public service using Swiss Ephemeris (ADR-010). |
| V1 | The MIT licence permits porting rule logic into TypeScript with notices kept, which is what makes a "reference implementation" role possible. |

**Consequence for ADR-002.** Integration modes and the recommended plan are in `kundli-integration-interfaces.md` §1. In short: the default is **Plan A**, a TypeScript engine as the production authority (no Swiss Ephemeris in production) with VedAstro built from pinned source as an offline **reference implementation** for CI; **Plan B** runs VedAstro in production behind the same interface if this audit and counsel allow it.

## 5. Local audit procedure (to run on a checkout)

Run in a clean clone; record the commit and paste outputs into `engine-audit-findings.md`. All commands use `git` so they work in PowerShell and bash.

```
git clone --depth 1 https://github.com/VedAstro/VedAstro.git
cd VedAstro
git rev-parse HEAD
git ls-files "*.csproj" "global.json" "Directory.Build.props" "Directory.Packages.props"
```

1. **Projects and frameworks (U7, U12).** Open every `.csproj` that the calculation project references and record `TargetFramework` and every `PackageReference`.
2. **Network call sites (U1, U2).**
   ```
   git grep -n -i -E "HttpClient|WebClient|HttpWebRequest|RestClient|WebRequest|Socket" -- "*.cs"
   git grep -n -i -E "https?://" -- "*.cs"
   git grep -n -i -E "BlobClient|BlobServiceClient|AzureStorage|CloudBlob|vedastro\.org|zaishi" -- "*.cs"
   git grep -n -i -E "Google\.Apis|Calendar|GeoLocation|TimeZone|Timezone" -- "*.cs"
   ```
   For each hit, decide: in the calculation path, or UI and admin only. Record file and line.
3. **Conventions (U3 to U5).**
   ```
   git grep -n -E "SE_TRUE_NODE|SE_MEAN_NODE|TRUE_NODE|MEAN_NODE|MeanNode|TrueNode" -- "*.cs"
   git grep -n -E "SEFLG_TOPOCTR|SetTopo|swe_set_topo|SEFLG_SIDEREAL|SetSidMode|swe_set_sid_mode|SE_SIDM_" -- "*.cs"
   git grep -n -i "ayanamsa" -- "*.cs"
   ```
4. **Outputs (U6).** Locate and read the implementations of: Lagna, planet sign and degree, retrograde, nakshatra and pada, D9, tithi, yoga, karana, Vimshottari Dasha (record the year length), Mangal dosha, matching.
5. **Licences (U8).** List every dependency's licence; record any AGPL, GPL or Swiss Ephemeris component and any native binaries or data files.
6. **Tests (U10).** List test projects and what each asserts; note whether expected values come from an independent source.
7. **Build and run (U11).** Build with a pinned SDK, run the 25 named fixtures from the validation plan on an **offline** machine (disconnect the network to prove U1), and record time and memory.

## 6. Pass criteria for the P0-5 gate

| Criterion | Pass if |
|---|---|
| Network | Every call site in the calculation path is absent, replaceable or removable; the run in step 7 succeeds offline |
| Data | No runtime dependency on remote data files |
| Licence | Every dependency listed; Swiss Ephemeris path chosen with counsel (ADR-010) |
| Conventions | Node convention, ayanamsa handling and house system identified and settable |
| Coverage | Each v1 field in the responsibility matrix maps to a located implementation |
| Extraction | A wrapper or a port can be built without Blazor and Google dependencies, or the egress-deny plan is accepted for them |
| Reproducibility | Builds from the pinned commit with a pinned SDK; results repeat exactly |
| Tests | Existing tests found, or the characterisation plan replaces them |

If **Plan B** is chosen, all criteria must pass. For **Plan A** with a reference run, only Network (offline run), Conventions, Coverage and Reproducibility are required, since the code is not deployed.
