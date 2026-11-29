# Engine audit (P0-2): VedAstro/VedAstro

**Date:** 2026-11-22 **Status:** COMPLETE for source inspection; build/run and legal verdicts remain out of scope.
**Subject:** https://github.com/VedAstro/VedAstro (the owner's named calculation code)
**Feeds:** ADR-002 (engine selection), `kundli-integration-interfaces.md`, roadmap P0-2 and P0-5

## 1. Method and limits

- A shallow clone was inspected at commit `4d14da8ae07560d5a4d8ba95ea6f5f5cf997e298` (`chore(library): remove duplicate System import`).
- The checkout was read with `git grep` and local file inspection. The VedAstro code was not built or executed; no .NET SDK was installed.
- The findings below distinguish source facts from recommendations. A source fact without a successful offline run is not evidence that the full library can be safely executed in our product.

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

## 6. Source audit at the pinned commit

### 6.1 Identity and licensing

| Finding | Evidence | Verdict |
|---|---|---|
| The repository carries an MIT licence | `LICENSE.md:1-22` | Source licence is MIT; preserve the notice if any rule code is ported |
| The library project declares MIT and targets .NET 7 | `Library/Library.csproj:4-5,31` | The project is not a current production artifact by itself |
| No SDK pin was found in the inspected tree | `git ls-files` found no `global.json`, `Directory.Build.props` or `Directory.Packages.props` | Reproducible builds need a wrapper-owned SDK pin |
| The library directly references SwissEphNet 2.8.0.2 | `Library/Library.csproj:83` | Swiss Ephemeris licensing remains a counsel question for any distributed/runtime use |

### 6.2 Calculation path and conventions

| Finding | Evidence | Consequence |
|---|---|---|
| SwissEphNet is imported by the main calculation class | `Library/Logic/Calculate/Core.cs:1` | VedAstro is not a browser-compatible, self-contained TypeScript engine |
| Planet bundles delegate to `PlanetNirayanaLongitude` for nine bodies | `Core.cs:813-855` | It covers the D1 planet output shape needed by the reference runner, subject to the missing implementation noted below |
| Mean versus true node is selected through `Calculate.UseMeanRahuKetu` | `Library/Logic/Tools.cs:2404-2417` | The source supports the requested mean-node convention, but the default value is not proven |
| Sidereal mode is set explicitly for house calculation | `Core.cs:3519-3538` | A wrapper must set the ayanamsa explicitly per request |
| The supported ayanamsa enum maps `LAHIRI` to 1 and `RAMAN` to 3 | `Library/Data/Enum/Ayanamsa.cs:15-23`; `SimpleAyanamsa.cs:10-23` | Lahiri is expressible, but the product must not inherit a mutable global default |
| House calculation uses Swiss `swe_houses_ex` with `P` (Placidus) | `Core.cs:3515-3538` | This conflicts with the product's fixed whole-sign v1 rule; do not reuse VedAstro house outputs as product truth |
| Lagna is obtained from house 1 | `Core.cs:431-440` | Its exact output depends on the Placidus path and cannot be adopted without a convention decision |
| Dasha year length mutates from the selected ayanamsa: 360 for Raman and 365.2564 for KP | `VimshottariDasa.cs:765-773` | VedAstro's Dasha convention is not the product's proposed 365.25-day rule and stays out of P2 |

### 6.3 Network and data surface

| Finding | Evidence | Verdict |
|---|---|---|
| The calculation project contains network-capable location infrastructure and Azure Table clients | `Library/Logic/Calculate/LocationManager.cs:40-149,392-439,742-753` | Never expose the library's location manager to birth input |
| Location fallback code calls Google timezone/geocoding URLs | `LocationManager.cs:783-888` | The reference runner must receive coordinates and a fixed offset; it must not resolve places |
| Local XML data files are included in publish output | `Library/Library.csproj:42-64`; four files exist under `Library/XMLData/` | D1 chart work can avoid event/prediction data entirely |
| The repository README documents an online Azure copy of event data | `README.md:540-545` | Full-library offline behavior is not proven; isolate the D1 call set and run with egress denied |
| `Time.Now` asks `Calculate.GeoLocationToTimezone` for an offset | `Library/Data/Time.cs:163-180` | The wrapper must construct time from an already validated offset and never call `Time.Now` |
| `Time(string, GeoLocation)` silently substitutes `DateTimeOffset.MinValue` and `GeoLocation.Empty` on parse failure | `Time.cs:72-97` | Validate the request before constructing VedAstro `Time`; do not rely on its parser for trust-boundary validation |

### 6.4 Build and testability risks

| Finding | Evidence | Risk |
|---|---|---|
| `Core.cs` and tests reference methods/fields such as `PlanetNirayanaLongitude`, `PlanetSayanaLongitude`, `TimeToJulianEphemerisTime`, `Calculate.Ayanamsa` and `Calculate.UseMeanRahuKetu`, but no definitions for them are present in the inspected tracked tree | `git grep` found references in `Core.cs`, `Tools.cs` and `LibraryTests`, while `git ls-tree` contains only the listed `Calculate/*` files | The pin cannot be certified as buildable from this checkout; a source-completeness investigation is required before generating a reference runner |
| Tests use MSTest on net7.0 | `LibraryTests/LibraryTests.csproj:3-20` | A runner needs a pinned SDK and package restore |
| Tests include intentional failing placeholders | `LibraryTests/Logic/Calculate/CalculateTests.cs:353-358`; `LibraryTests/managers/EventManagerTests.cs:18-27` | Existing green status cannot be assumed |
| Some longitude tests compare against values constructed through library helpers | `CalculateTests.cs:844-867` | Those rows are not independent oracles |
| Other tests use book-derived values but with loose tolerances (for example 1.8 degrees) | `ManualOfHinduAstrologyTests.cs:70-113` | They are useful characterisation data, not release-grade numerical truth |

## 7. Recommendation

1. **Pin `4d14da8ae07560d5a4d8ba95ea6f5f5cf997e298` as the audited VedAstro identity only.** Do not consume the NuGet package, Docker image, or hosted API.
2. **Keep Plan A.** Use the TypeScript engine as the only production authority, with the requested browser preview, mean nodes, Lahiri, and whole-sign houses.
3. **Do not start P2-2's VedAstro reference runner yet.** First resolve why the pinned tree lacks the referenced core definitions; until then P3-1 cannot claim a reproducible VedAstro runner.
4. **Treat VedAstro as a diagnostic/reference input, never a source of product house values.** Its source explicitly uses Placidus for houses and has mutable global settings.
5. **For any future reference runner, use a narrow adapter:** validated UTC/offset plus coordinates in; D1 longitudes and source metadata out; no `LocationManager`, `Time.Now`, event/prediction modules, or outbound network. Run it in a deny-all-egress container only after source completeness and counsel review.

### P0-2 exit status

- Licence: **source fact complete; counsel still required for Swiss Ephemeris use**.
- Ephemeris and runtime: **identified** (SwissEphNet, .NET 7 project).
- Network/data: **unsafe for whole-library execution; narrow path isolation required**.
- Conventions: **mean/true node selector found; Lahiri/Raman mappings found; Placidus house path found; default and exact D1 longitude implementation unresolved**.
- Coverage: **broad library surface exists, but the exact required implementation is not build-certified**.
- Tests: **MSTest suite found; not independent or release-ready as-is**.
- Reproducibility: **not passed** because the source tree lacks a pinned SDK and was not built.
