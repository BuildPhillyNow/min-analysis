> **Status, December 15, 2026: sections 2 and 3 below are superseded.**
> The matched-control estimate described in section 2 (about 400 to 500 new-construction units; 1,000 to 1,400 with
> conversions) could not be reproduced. The script that produced it was never saved, the two stored citywide files
> disagree with each other, and the result changes sign with the outlier trim. City unit counts on alterations are
> also missing before the March 2020 permit-system change, so conversion comparisons that reach back past 2020 are unreliable.
>
> The current analysis is in five scripts, each of which states its method at the top and writes every result. Since
> December 15 the main measure is `zoning_filings.py`: MIN applies only to zoning applications filed on or after July 18,
> 2022, so projects are counted by zoning permit date. Construction starts (`project_starts.py`) are the second check.
>
> | Script | Question | Headline |
> |---|---|---|
> | `zoning_filings.py` | Did zoning permits for 10+ home projects fall more inside MIN than in comparable areas? (main measure) | Homes: −72% vs −45% (gap 27 points, −5 to 53). Projects: −60% vs −45% (gap 15 points, −8 to 35). Only applications filed under MIN: homes 23 points (−4 to 45), projects 18 points (−4 to 34). District 3 projects: −74% vs −45% (gap 28 points, 7 to 50); homes gap 34 points (−15 to 62). District 7: no difference. University City vs Center City core, homes: −92% vs −34% (gap 59 points, 14 to 197). 21 privately financed projects (690 homes) filed under MIN have zoning permits inside it |
> | `project_starts.py` | Did 10+ unit project starts fall more inside MIN than in comparable areas? | Overlay-wide: −66% vs −60% in projects (gap 6 points, 95% range −11 to 22); −70% vs −58% in homes (gap 12, range −17 to 33). District 3: gap 8 (−13 to 32). District 7: gap 8 (−31 to 28). University City vs Center City core: −65% vs −25% (gap 40, range 5 to 78; homes 64, range 27 to 130) |
> | `zoning_conversion.py` | Do zoning permits under MIN convert to building permits less often? | No: 49% vs 53% within 24 months |
> | `parcel_odds.py` | Site by site, did MIN parcels become less likely to be developed? | Odds ratio 0.49 in price-matched tracts (0.25 to 0.96); 0.43 citywide (0.22 to 0.84); 0.91 within 1,500 ft of the boundary (0.36 to 2.33) |
> | `matched_control.py` | The building-permit version, by period and project type | New construction −29% vs −23% from a 2016–2020 baseline (gap 6, range −92 to 69) |
>
> **Main measure moved to zoning permits, December 15, 2026.** A building permit issued after July 18, 2022 can belong
> to a project zoned years earlier under the old rules, so counting construction starts mixes in projects MIN never
> reached. `zoning_filings.py` pulls zoning permits for new construction or additions from 2016 on, including the legacy
> permit types used before March 2020 (ZP_ZON/USE and ZP_ZONING; NEWCON and ADD), merges repeat permits on a parcel within
> three years, and takes homes from the permit text or, failing that, BPN's project records. Weak points: the data give
> the permit's issue date, not the application date (2520 N Front St got its zoning permit in October 2022 and still
> provided MIN units); permits before 2020 usually state a unit count and later ones seldom do, so the source of unit
> counts changes in 2020 (with 2020–22 as the before period, all in the current system, the homes gap is 15, −6 to 32);
> conversions needing only a change-of-use permit are left out; and MIN areas were booming just before the overlay.
>
> **Cleanup, December 15, 2026 (later the same day).** The first zoning-permit count included permits that are not
> housing (cell antennas, canopies, awnings, a cellar infill) that borrowed a unit count from a BPN project on the same
> parcel, sometimes years apart, and counted a stalled project's extension as a new project. Now: permits whose text is
> plainly not housing are dropped; a BPN unit count is borrowed only from a project active within a year of the zoning
> permit; extensions, renewals and reinstatements merge into the earlier project, while a new application counts as a new
> project (MIN exempts only a "valid zoning permit application" filed before its effective date, Bill 210633-A §2); one
> hand-read merge (4306 and 4312 Market St); a BPN count is dropped when the parcel's own new-construction building
> permit is plainly non-residential (3300 Chestnut St, a Penn performing arts center, and five sites outside MIN). The overall homes gap moved from 22 to 24 points, the projects gap from 7 to
> 14; District 3's range now clears zero in projects, not homes.
>
> **Site merge, December 15, 2026 (evening).** The City assigns a new 881xxxxxx parcel account when lots are consolidated for a
> project, so one building could appear as two projects, each with its own zoning permit. `zoning_filings.py` now merges repeat
> permits within three years by site (the street address as well as the parcel account). It merged 25 duplicates, among them
> 2739 N 5th St, 1952-58 N Front St, 2009 N Howard St, 4050 Ludlow St, 4415 Chestnut St and 510 N Broad St (410 homes), and
> changed the homes count on three permits (3315 N 13th St 23→28, 3952-54 Lancaster Ave 12→15, 642 Moore St 48→52). Effect:
> main homes gap 24→27 points, projects 14→15; District 3 projects 28 (7 to 50), homes 34 (−15 to 62); University City against
> the core unchanged; filed under MIN only, homes 23 (−4 to 45), projects 18 (−4 to 34); projects inside MIN under MIN 39→38.
>
> **Comparable areas** (`comparable_areas.py`, `public/data/comparable_tracts.csv`). The comparison group is every project of
> 10+ homes outside today's MIN boundary in a 2010 census tract whose median home sale price per square foot, July 2016 to
> July 2020 (`tract_prices_pre_min.csv`), falls between the 5th and 95th percentile of the tracts where MIN projects sit
> ($54 to $273): 213 tracts and 626 projects. Tracts priced above (Center City, Graduate Hospital, Northern Liberties) or
> below (Haddington, Hartranft, Hunting Park) are left out. Four other definitions are in the results table.
>
> **Neighborhoods and the rent gap** (`neighborhoods.py`). Projects are placed in the City's neighborhood map (OpenDataPhilly,
> MAPNAME) and counted for the four years before MIN and the four years under it, plain counts with no ranges. Rent gap per
> month for a 2-bedroom = new-building rent minus MIN rent. New-building rent = the Zillow Observed Rent Index (all homes plus
> multifamily, smoothed, October 31, 2026) for the neighborhood's ZIP, adjusted up to a new 2-bedroom by BPN's estimate (the
> index covers old and new rentals alike). MIN rent = $1,104, the City's 40% of area median income gross rent for a 2-bedroom (2026 Mixed Income Housing
> Compliance Overview, June 3, 2026, Table 1), less a 10% utility allowance (our assumption) = $994. A neighborhood takes the ZIP
> covering most of its area inside MIN. The pro forma's code and assumptions are not public. The gap is not highest where building fell most: East Kensington ($1,638) and West Kensington ($1,609) exceed
> University City ($1,318), and West Kensington held up.
>
> **Year-by-year map** (`map_co_dates.py`, `map_pipeline_years.py`). Completion dates are the earliest certificate of
> occupancy on a new-construction or addition building permit issued on or after the zoning permit, by parcel account or
> address (City permits table). A project's status at a year's end uses those dates. Only projects zoned on or after July 18,
> 2022 are counted; projects zoned earlier that finished since are not.
>
> **Filing dates** (`filing_timeline.py`). A permit number dates its filing: ZP-2022 numbers below 8600 and all earlier years
> were filed before July 18, 2022. Policy dates marked: the full 10-year abatement's last day, December 31, 2021 (Bill 200366,
> signed December 15, 2020; applications from January 1, 2022 phase down 10% a year); MIN's effective date; the April 25, 2023
> corridor (Bill 230007).
>
> `export_site_data.py` collects the figures the site shows into `src/data/generated/min-evidence.json`.
> `project_starts.py` uses BPN project groupings (a derived cohort file is committed); `parcel_odds.py` needs the BPN parcel cache.
>
> **Correction, December 15, 2026: retired parcel accounts.** `project_starts.py` located each project through the
> parcel account on its permits, then dropped projects with no location. When lots are merged the City retires the old
> accounts, so 266 records (many of them finished buildings) were dropped. They are now located through the City's
> address service, AIS (`analysis/ais.py`, cached in `data/ais_projects.csv`), which gives each address's current account,
> point and census tract; the current account is swapped in before repeat records are merged. `zoning_conversion.py` and
> `matched_control.py` had the smaller form of the same gap (missing census tracts) and now fill tracts the same way;
> `zoning_conversion.py` also finds building permits filed under the new account (3 of 13 such projects had one, among
> them 4245 Sansom St). The cohort grew from 1,214 to 1,454 projects. The overlay-wide gap fell from 14 points to 6, the
> homes gap from 27 to 12, and the District 3 gap from 25 to 8; all now have ranges that include zero. University City
> against the Center City core moved from 48 to 40 points and still excludes zero. The 2018 placebo (pretending MIN took
> effect July 2018) now shows starts rising 83% inside MIN against 26% in comparable areas, up from 30% against 26%: the
> restored projects show a boom in MIN areas just before the overlay.
>
> Two corrections made on November 24, 2026:
>
> 1. **Repeat records merged.** BPN's groupings can hold several records for one development (a zoning-stage record and a
>    building-stage record, or one per building permit), mostly before 2020 and more often inside MIN. Counting each as a
>    project inflated the "before" rate inside MIN. Records on the same parcel or address that start within three years of
>    each other are now one project. Unmerged, the overlay-wide gap was 24 points (4 to 48) and the homes shortfall about
>    1,900; merged, 14 points (−5 to 35) and about 900 (none to 2,200). Two-year and five-year rules give 13 and 11 points.
>    `parcel_odds.py` and `zoning_conversion.py` count parcels, not records, and were not affected.
> 2. **University City redrawn.** "University City" is now the part of MIN inside the University City District boundary
>    (`data/ucd_boundary.geojson`, City BIDs layer), not all of MIN in District 3. Mantua, Belmont and the blocks further
>    west are reported separately.
>
> Boundary test, December 2026: the test now runs at 1,000, 1,500, 2,500 and 5,000 feet, with an outer-ring version that skips
> the strip along the line, overall and by district (District 3's part of MIN is compared with the area nearest it, District 7's
> likewise). After the December 15 correction, overall the gap is 3 points at 1,500 feet and 8 at 2,500 and 5,000. In District 7
> there is no gap at any width because the strip outside MIN fell as much as MIN did: the whole area is in a slump, which is not the same as MIN neighborhoods doing well. In District 3 the gap is 22 to 29 points, but
> its range includes zero at every width.
> Comparison areas in this test are not price-matched and the counts are small.
>
> Rent calculator, December 2026: break-even rents are outputs of BPN's pro forma (the model's code and assumptions are not public); market rents are Zillow ZORI for October 2026; affordable rents are the City's 2026 gross limits less a 10%
> utility allowance. The earlier calculator used a different model's break-even band.
>
> Known weak points, all shown on the site: the overlay-wide gap in project starts, and the gap in each council district,
> could be chance; near the MIN boundary the gap disappears; pre-2020 trends were not parallel (MIN areas boomed from 2018);
> projects that include new construction alone show no gap; renovations of existing apartment buildings count as projects;
> the site-by-site model finds a larger effect than the project count, and the two have not been reconciled.

# MIN Overlay Impact Analysis — Methodology & Robustness

**Build Philly Now. Current analysis: the status note at the top of this file and the four scripts it lists (data through July 2026). Sections 1 to 8 below are the August 2026 methodology, kept as a record of what was tried. Sections 2 and 3 are superseded and their unit estimates are withdrawn; the other sections have not been re-run since August, so check them against the scripts before citing.**

This document records how the analysis was built, every way we stress-tested it, and — just as important — where the evidence is strong and where it is not. It is written so that a hostile, competent analyst could re-run our steps and reach our conclusions, and so that our public claims never outrun what the data supports. Where a number is contestable, we say so and give the range.

**Sourcing standard.** Every figure falls into one of two buckets, and we never blur them. (1) **Our own analysis** of the L&I permit, OPA parcel, and PCPC zoning-overlay records — units, completions, entitlement timing, classification, the deterrent, the funnel. (2) **Official city program reports** (the Mixed Income Housing / MIR reports) — used only for figures that do not exist in permit data: affordable-unit counts and Housing Trust Fund revenue. These are always attributed ("per the city's own report"). We do **not** use numbers we cannot independently reproduce or trace to an official published source — in particular the "673 permitted / 191 affordable" figure quoted from a Council office via a news article is excluded.

---

## 1. Data and design

**Universe.** All L&I building permits (`permittype IN ('Building','Residential Building')`) in Council Districts 3 and 7, pulled from the city's CARTO `permits` table. Restricting to building permits (not the trade permits — electrical, plumbing, mechanical — that the original file mixed in) is both cleaner and lossless: the ≥10-unit projects that MIN regulates are essentially all `Building` permits, and this filter reproduces the original analysis's 247 large permits exactly (246/247 identical). Script: `build_permits.py`.

**Treatment vs. control.** *Inside MIN* = permit point falls within the `/MIN` overlay polygon (exact point-in-polygon against the PCPC `Zoning_Overlays` shapefile). *Control* = permits outside MIN but within the same two council districts. This within-district difference-in-differences (DiD) design absorbs anything that hit CD3/CD7 as a whole — neighborhood trends, interest rates, construction costs, the tax-abatement phase-out. The spatial classification was validated at **100%** against the original analysis's flag on all 247 large permits.

**Study window (symmetric 4-year).** Pre-MIN: Jul 18 2018 – Jul 17 2022. Post-MIN: Jul 18 2022 – Jul 17 2026. Equal 4.0-year periods anchored exactly on the policy's effective date and its fourth anniversary. This replaces the original's asymmetric Jan 2019–Dec 2025 window and removes the arbitrary start date.

**Dating: when did MIN actually apply?** The city's own rule (§14-533, confirmed in the 2024 MIR report) is that MIN attaches to projects whose **zoning-permit application was filed after July 18, 2022** — an *entitlement-date* trigger, not a building-permit date. We therefore date each project two ways and report both: by **building-permit date** (when construction was permitted) and by **entitlement date** (earliest development zoning permit at the parcel — the city's legal trigger). This distinction turns out to matter a great deal (§2).

**Boundary vintages.** MIN's boundary was amended five times (Bills 210633-A, 220418, 230007, 240333, 250372). We reconstructed dated boundary vintages (`reconstruct_vintages.py`) and verified that **no amendment misclassifies a single project in the analysis** — the one substantive geometry change (Bill 230007's 54th→63rd L corridor extension) contains one large project, entitled in 2020, i.e. pre-MIN regardless. Details in the boundary appendix.

**Reproduction gate.** Before changing anything, we confirmed the rebuilt pipeline reproduces the published legacy-window figures to the decimal: new-construction ≥10u DiD 27.7→8.7 inside / 6.8→4.6 outside; 64 lost permits (122 expected − 58 actual); per-project size estimators mean 60.4 / trimmed 46.6 / median 30.0. The machinery is faithful; what follows is about *interpretation*, not arithmetic.

---

## 2. The deterrent, measured in units against a matched control (SUPERSEDED, withdrawn)

Housing supply is counted in *units*, not permits — a permit is one row whether it holds one home or four hundred. So we measure units, and — decisively — against a control matched on **market strength**, not just geography.

**Why the control is everything here.** MIN blankets the strong-market submarkets of Districts 3 and 7 (University City above all); it was expanded repeatedly, with no market studies, to cover any area with workable development economics. The parcels left *outside* MIN within those districts are therefore, by construction, the weaker-market leftovers. A naive within-district DiD compares a strong market to weak ones and books the entire strong-vs-weak gap as "MIN." That inflates the estimate: the within-district figure is ~1,000–2,200 deterred units, but it is an **upper bound contaminated by control selection**, not a defensible number.

**The matched control.** We pulled every ≥10-unit building permit citywide (2018–2026, `citywide_large_alltypes.csv`), spatially classified inside/outside MIN, and restricted the non-MIN control to parcels whose OPA land value per square foot falls inside the inside-MIN band — comparing MIN parcels to genuinely comparable strong-market parcels citywide (Center City, Fishtown, Graduate Hospital, etc.) instead of weak West Philly. Zoning-stratified cross-checks (CMX-2/3/4/5, RM-1, IRMX).

**Result: a real but modest deterrent of ~400–500 new-construction units.** The new-construction unit DiD is **+16 to +23 pp and stable** across the 10/20/50-unit cutoffs and across outlier-trimming. The direction is positive in every specification we ran.

| New construction ≥10u, matched control | DiD | Deterred units |
|---|---|---|
| Build permits (outlier-trimmed) | +16 to +23 pp | **~400–500** |
| Delivered / completed (trimmed) | +3 to +6 pp | ~60–130 |

Two honest limits on the magnitude:

- **Conversions are too spiky to anchor a number.** MIN also regulates conversions (10+ unit additions/alterations), and non-MIN strong markets did more adaptive-reuse when ground-up stalled. Including conversions raises the raw estimate to ~1,000–1,400 units — but that is dominated by one or two mega-conversions (a single 1,017-unit project); trimming the two largest halves it. We report the stable new-construction figure and treat the conversion channel as directionally-consistent but **not reliably quantifiable** — development is spiky, and a handful of mega-projects swing any count.
- **Permitting vs. delivery.** The ~400–500 is deterred *permitting*. The incremental effect on *completed* housing against a matched control is small (~60–130 units) — most deterred projects would have struggled to complete in this rate environment regardless.

**A finding we tested and discarded — stated so no one resurrects it.** An earlier within-district cut showed inside-MIN projects completing at 59% vs. 92% outside, and we briefly treated it as a clean feasibility signal. **It does not survive a matched control:** against comparable strong-market parcels, inside-MIN projects complete at ~82% vs. the control's ~75% — no worse. The 59-vs-92 gap was an artifact of the weak within-district control (small West Philly projects finish reliably; large projects stall everywhere). **We make no completion-rate claim.**

**Threshold gaming: none.** No bunching just under the 10-unit trigger (the inside 7–9u vs 10–12u ratio actually *fell* post-MIN — developers stopped building rather than downsizing).

**Bottom line for the deterrent.** Real, positive across every rigorous specification, and ~400–500 deterred new-construction units against a market-matched control. This is a supporting fact, not the headline — the headline is production (§4–6).

---

## 3. Independent R cross-check (SUPERSEDED, withdrawn)

To make sure the effect wasn't an artifact of how we sliced inside/outside, we rebuilt the DiD from a completely different construction — a spatial grid-cell × quarter panel — with formal inference the original lacked. Scripts: `analysis/r/min_did.R`, `min_did_diag.R`, `min_did_rush.R`.

- **Two-way fixed-effects (fixest), clustered SEs:** all-types large deterred permits **70 (95% CI 29–112)**; new construction 68 (33–103); dropping spatially-mixed cells 75 (37–113); rush-excluded 56–58. Brackets the flat-counterfactual 64.
- **Event study:** pre-treatment coefficients are marginally non-parallel (joint Wald p≈0.04), driven by the 2021 tax-abatement rush inflating the inside pre-period. We disclose this rather than bury it.
- **Callaway–Sant'Anna:** the "simple" ATT comes back near zero. We ran this down: CS anchors every comparison to the last pre-quarter (2022Q2), which sits on the downswing from the rush peak, flattening the estimate. It is a baseline-choice artifact, not a refutation — but it *is* a caution that the precise magnitude is sensitive to how the 2021–22 rush is handled.
- **Rush sensitivity:** excluding the abatement-rush window *widens* the raw DiD (the control's post-decline was largely the rush unwinding), consistent with the original write-up's §9.

**Bottom line:** the deterrent replicates across an independent geography and estimator, and the *direction* is stable; its *magnitude* is genuinely uncertain and rush-sensitive. (This cross-check is on permit *counts* and uses the within-district control, so its magnitude carries the same control-selection inflation as the naive within-district DiD; the defensible housing-supply number is the market-*matched* new-construction figure in §2 — ~400–500 units.)

---

## 4. What actually got built under MIN (classification)

A raw count of "large projects built inside MIN since 2022" is meaningless, because most of them are **not market-rate development responding to MIN's mandate.** Two filters matter, applied via the real zoning-permit date and ownership/program (`classify_projects.py`):

- **Entitlement timing** — MIN governs projects that filed a zoning permit *after* it took effect. Some of what carries a post-2022 building permit inside MIN was entitled *before* MIN (pre-MIN pipeline draining out) and isn't subject to the mandate.
- **Program** — LIHTC and public-housing projects are affordable regardless of MIN. Student housing *is* subject to MIN when built by a **private** developer (The Mark / Landmark) — only institution-built student housing is exempt. And **MIN covers conversions** (10+ unit additions/alterations), so "no zoning permit" is not itself an exemption.

Breaking the large building permits inside MIN by real zoning-permit date and program (counts are definition-sensitive — finalized in the Phase B canonical build):

| Group | Projects | Units | Subject to MIN? |
|---|---:|---:|---|
| **Market-rate + private student, entitled UNDER MIN** | **22** | **1,326** | **Yes — the genuine set (incl. The Mark, private)** |
| Market-rate, pre-MIN pipeline (ZP before MIN) | 63 | 3,045 | No — grandfathered |
| Conversions (no matched ZP) | 76 | 4,219 | Mostly — MIN covers conversions; "no ZP" is largely a matching artifact |
| Subsidized / LIHTC / public housing | 7 | 605 | No — affordable regardless |
| Institutional student housing (exempt) | 1 | 116 | No — built by the institution |
| MIN-affordable + MIHB program | 8 | 396 | (the actual MIN outputs) |

*(All inside-MIN ≥10u projects, 2018–2026, deduplicated by parcel; `build_canonical.py` → `canonical_min_projects.csv`.)*

So the genuine answer to "how much new development has been *entitled and built* under MIN's mandate in four years" is **22 projects / 1,326 units** (including The Mark's 363-unit private student tower) — of which **only 7 have been completed (291 units)**, 8 projects in Gauthier's CD3. A modest tally across a hot four-year window. The "recovery" some point to is dominated by pre-MIN pipeline, conversions, and subsidized deals (a PHA project, LIHTC's Frankford Plaza) — not a wave of developers choosing to build under MIN's mandate.

*(Exact project-level counts — deduplication, zoning-permit matching, and precisely how conversions and The Mark are treated — get pinned to one canonical build in the data-regeneration step. Charts will show the genuine set, never the mixed "46".)*

---

## 5. The entitlement mirage (paper permits vs. housing)

MIN's defenders point to the pipeline of zoning-permitted units. But entitlements aren't housing — and we make this point **only with numbers we produce ourselves** from the permit and parcel record (`entitlements_cd37.csv`, `canonical_min_projects.csv`):

- **Of the 22 market-rate projects genuinely entitled under MIN, only 7 have been built** (291 of 1,326 units) — roughly a third, four years in.
- **Entitlement → building-permit conversion fell** inside MIN from 76% (pre-MIN, ≥2-yr-mature cohort) to 61% (post-MIN): a growing share of MIN-area entitlements never proceed to construction.
- **133 post-MIN inside-MIN entitlements that never pulled a building permit are still classified as vacant land** — entitled, nothing built. (A smaller set — ~7 — were sold after entitlement and remain vacant, a speculative "entitle-and-flip" signature; real but not the dominant story.)

*We deliberately do NOT cite the "673 permitted / 191 affordable" figure that has circulated from the Council office (via a Nov-2025 news article). We cannot independently reproduce it, its "permitted" basis is ambiguous, and it appears to fold in LIHTC/subsidized units. Every number above comes from our own analysis of the permit and parcel record.*

---

## 6. Reconciliation with the city's own report

The 2024 Mixed Income Housing Programs Report (DPD) independently confirms the core: MIN's delivered affordable output through 2024 is **~18–23 units across four projects, every one of them in CD7 — zero in Gauthier's CD3.** The report also states the entitlement-date trigger in the city's own words, and its project appendix lets us verify that the big post-MIN University City projects are LIHTC/PHA/student, not MIN-mandate affordable housing. When the 2025 report lands, these figures get their final reconciliation.

---

## 7. Voucher search (an open question, disclosed)

A MIN amendment lets project-based vouchers count toward the affordability requirement at the full voucher payment standard, which could be how some MIN units pencil. We searched every public building-level source — the PHA Project-Based Voucher listing, the PHA Moving-to-Work Table 3/4 commitments, and HUD's Multifamily Assistance & Section 8 (PBRA) database — and found **no market-rate MIN project recorded as voucher-assisted at the building level** (PHA's vouchers go overwhelmingly to dedicated affordable/supportive developers). But that mechanism operates at the tenant/unit level and wouldn't necessarily appear in development-level data, so we **cannot confirm or refute** voucher-dependency without a per-project data request to the city. We do not assert it.

---

## 8. Limitations (stated plainly)

- **Parallel trends** is the identifying assumption, and it is marginally violated in the pre-period by the 2021–22 abatement rush (§3). We address it with rush-excluded and clean-pre-window robustness, but it is a real caveat.
- **The post-2022 slowdown is mostly macro, and the control choice is decisive.** Development fell citywide (rates, construction costs, abatement expiry), and strong markets fell hardest. The within-district DiD compares strong MIN submarkets to weak-market leftovers and so *overstates* MIN's effect (~1,000–2,200 units). Against a market-strength-matched control the defensible figure is **~400–500 deterred new-construction units** — real and positive across every specification, but modest, and outlier-sensitive once conversions are included. We do not claim a completion-rate effect (it does not survive a matched control).
- **Unit-count coverage** is ~39% of all permits; the ≥10-unit analyses use only permits with confirmed counts, which is where MIN's trigger lives.
- **Small control group** (large market-rate permits outside MIN within CD3/CD7 are few), which widens uncertainty on the outside-MIN cells.
- **Transit proximity is partly a land-value effect,** not solely a MIN effect; the TOD argument is therefore made on economic-feasibility grounds, not on any claimed density/FAR reduction (MIN does *not* reduce transit-zone FAR — see the TOD note).
- **The 2026 tail is provisional** — recent months are subject to L&I reporting lag and get re-pulled at launch.
- **Voucher-dependency is unconfirmed** (§7).

---

## Reproduce

`build_permits.py` (pull + spatial join) → `compute_stats.py {legacy|symmetric}` (DiD figures) → `classify_projects.py` (market-rate vs subsidized) → `pressure_test.py` (completions, unit-weighting, spillover, threshold) → `reconstruct_vintages.py` (boundary vintages). Independent cross-check: `analysis/r/min_did.R` (+ `_diag`, `_rush`). All intermediate CSVs in `analysis/data/`.

> **Financing by year** (`financing_by_year.py`, December 15, 2026): homes in zoning permits for 10+ home projects inside
> today's MIN boundary by calendar year, split into market rate, voluntary bonus (City 2025 Mixed Income Housing Program
> Report), MIN-compliant (privately financed, filed on or after July 18, 2022) and tax credit or nonprofit (PHFA 9% awards
> 2021-2025, HUD's LIHTC database new construction placed in service through 2024, and projects read by hand). No public
> City DHCD production list (new construction and unoccupied rehab, complete or under construction) added December 15, 2026: it moved
> 3701 Brown St (Triangle Senior, 2022) and 118-60 E Indiana Ave (the Mill, Impact Services, 2019) to nonprofit and found no
> MIN-era tax-credit deals. PHFA has published no 2026 9% award list (latest: October 2025); 4% deals appear only in board agendas,
> and the 41 agendas from 2023 to 2026, plus PAID agendas, list only rehab and preservation in Philadelphia (Mid City, Beury,
> Mary Field, 801 Residence, Westpark, The Pavilion), none new construction in MIN. Recent tax-credit projects can still be missed.
>
> **Conversions** (`conversions.py`, `data/conversions_hand_read.csv`). 3,614 change-of-use permits that add housing were in scope;
> 449 of 629 checked stated no unit count, so we read 159 by hand: the 76 counted at 10+ homes and 83 unknowns left after screening
> (rules in the script), with every other permit and rental license on the parcel. Homes added = homes after minus homes before.
> Confirmed 10+ homes: inside MIN before MIN 2 (47 homes), under MIN 0; comparable areas before 8 (332 homes), under MIN 6 (136).
> Cannot tell from City records: 4 and 12 inside MIN, 28 and 33 in comparable areas (the City's current permit system records only
> "Multi-Family"). Some inside-MIN unknowns are use permits on new buildings already counted (118 E Indiana, 4014 Ludlow,
> 620 N 37th, 2009 N Howard). 508-14 S 42nd St may be +26 to +48. 4902-06 Chestnut St is listed among the 11-unit unknowns with its
> prior use unknown. The City has since said it is not a MIN project: a change of use with no new floor area is not
> "development," so it is not a Residential Housing Project.

## Zoning permits with no parcel account (found December 19, 2026)

`zoning_filings.py`, `conversions.py` and `zoning_conversion.py` each kept only permits with a parcel account and a map
point. A permit filed on a lot the City has since merged or split has neither, so it dropped out without a count. Of the
25,348 zoning permits pulled for the main measure, 1,498 were dropped this way, 1,450 of them housing-type
(`analysis/data/zoning_permits_without_parcel.csv` lists each one, with the address-service match where there is one).

Fix: `ais.fill_location` now looks the account and point up by address (City address service) before the filter, and
the scripts print how many permits they still cannot place. Of the 1,450, 839 are placed by address and 611 are not
(blank addresses, address ranges the service cannot match, and parks, campuses and similar sites).

Not done: the published cohort files and figures are **not regenerated**. A full rebuild needs
`analysis/data/bpn_parcel_project.csv`, which is not in this repository. 63 of the 1,450 permits state 10 or more
homes, 24 of them placed by address and 39 not. 13 of the 63 were issued after MIN took effect, among them 4006
Chestnut St, 4401 Holden St (LIHTC), 620 N 40th St and 601 N 37th St. Not all 13 are inside MIN, and the rebuild will say
which are. 3600 Chestnut St (443 homes) is on the list but is not new housing: it is Greystar and Penn's renovation of
the existing Sansom Place West tower (3650 Chestnut), and should not be counted as a new project. Until the cohort is
rebuilt, the post-MIN counts on the site are probably lower bounds. The 39 stated-10+ permits that address lookup cannot
place (address ranges, "subdivided portion" addresses, blank addresses) are still missing and need a different match.

Also: `ais.py` no longer caches a failed request as a miss, and looks addresses up in parallel.
