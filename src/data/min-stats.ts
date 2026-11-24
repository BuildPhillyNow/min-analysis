/**
 * Core statistics from the MIN Parcel-Level Impact Analysis.
 *
 * Updated March 2026 with data through December 2025.
 * Source: 11,431 building permits (Jan 2019 – Dec 2025) in Council
 * Districts 3 and 7, enriched with OPA parcel data and L&I permit statuses.
 * Spatial join against PCPC Zoning_Overlays shapefile for MIN classification.
 *
 * Study design: within-district difference-in-differences.
 * Pre-MIN: Jan 2019 – Jul 17, 2022 (3.54 years)
 * Post-MIN: Jul 18, 2022 – Dec 31, 2025 (3.45 years)
 * Equal-length periods; annualized rates used throughout.
 *
 * RECONCILED (Aug 2026) against the City of Philadelphia 2025 Mixed Income Housing
 * Program Report: production confirmed at 19 MIN units (40% AMI). The deterrent
 * headline now uses the market-strength-MATCHED control (~450 new-construction
 * units, METHODOLOGY.md §2); the within-district trimmed-mean (~3,000) is demoted
 * to a labeled upper bound. See UNIT_LOSS.
 */

// ===== Core DiD Finding =====
// Primary analysis: new construction permits with ≥10 confirmed units
// These are the projects that legally trigger MIN's 20% affordability mandate.

export const DID = {
  /** New construction ≥10 units — the projects MIN directly regulates */
  newConstruction: {
    insidePreRate: 27.7,
    insidePostRate: 8.7,
    insideDeclinePct: 68.6,
    outsidePreRate: 6.8,
    outsidePostRate: 4.6,
    outsideDeclinePct: 31.6,
    didEffect: 37.0,
  },
  /** All permit types ≥10 units (includes additions/alterations/conversions) */
  allTypes: {
    insidePreRate: 35.3,
    insidePostRate: 16.8,
    insideDeclinePct: 52.4,
    outsidePreRate: 10.5,
    outsidePostRate: 7.8,
    outsideDeclinePct: 25.1,
    didEffect: 27.3,
  },
  /** Broader context: all permits with unit counts (not a causal MIN claim) */
  allPermits: {
    insidePreRate: 486.7,
    insidePostRate: 370.4,
    insideDeclinePct: 23.9,
    outsidePreRate: 184.7,
    outsidePostRate: 233.9,
    outsideChangePct: 26.6, // grew
    didEffect: 50.5,
  },
  /** Study period */
  prePeriodYears: 3.54,
  postPeriodYears: 3.45,
  policyDate: "July 18, 2022",
  billNumber: "220519",
  /** Total permits analyzed */
  totalPermits: 11431,
  permitsWithUnitCounts: 4462,
  largePermits: 247,
};

// ===== Unit Loss / Deterrent Estimates =====
// Based on ≥10-unit new-construction projects inside MIN — the category MIN regulates.
//
// HEADLINE = deterred new-construction units against a market-strength-MATCHED
// citywide control (METHODOLOGY.md §2). This supersedes the earlier within-district
// trimmed-mean estimate (~3,000), which the same methodology now classifies as an
// upper bound contaminated by control selection (MIN blankets the strong-market
// submarkets; the parcels left outside MIN within CD3/CD7 are weaker-market leftovers).

export const UNIT_LOSS = {
  lostPermits: 64,
  /**
   * HEADLINE: total housing units deterred vs a market-strength-matched control,
   * counting new construction AND conversions (methodology §2). The new-construction
   * core is stable (~450, a +16–23 pp DiD); the conversion channel adds the rest but
   * is spikier (dominated by a couple of mega-conversions), so we cite the total as a
   * range. This SUPERSEDES the within-district permit×size method (see below), which
   * runs far higher because its control is the weaker-market parcels left outside MIN.
   */
  headline: 1200,
  headlineLabel: "~1,200",
  deterredTotalRange: { low: 1000, high: 1400, label: "1,000–1,400" },
  /** Stable new-construction-only component — the matched-control DiD figure */
  newConstructionUnits: 450,
  newConstructionLabel: "~450",
  matchedControlDid: { low: 16, high: 23, label: "+16 to +23 pp" },
  /** Within-district permit×size method — SUPERSEDED; control selection inflates it */
  withinDistrictUpperBound: { low: 1920, high: 3866, label: "~1,900–3,900" },
  estimators: {
    mean: { avgUnits: 60.4, lostUnits: 3866, label: "Mean (within-district, superseded)" },
    trimmedMean: { avgUnits: 46.6, lostUnits: 2983, label: "Trimmed mean (within-district, superseded)" },
    median: { avgUnits: 30.0, lostUnits: 1920, label: "Median (within-district, superseded)" },
  },
  /** Affordable units deterred ≈ 20% of the total deterred (MIN covers conversions too) */
  affordableUnitsLost: 240,
  affordableUnitsLostLabel: "~240",
  /** What MIN actually produced — City of Philadelphia 2025 Mixed Income Housing Program Report */
  affordableUnitsProduced: 19,
  producedSource: "City of Philadelphia 2025 Mixed Income Housing Program Report (Aug 2026)",
  /** Distribution context (within-district large projects) */
  distribution: {
    p25: 17,
    p50: 30,
    p75: 83,
    max: 405,
    projectsOver100: 26,
  },
};

// ===== Unit Production (from actual units, not permit counts) =====

export const UNIT_PRODUCTION = {
  inside: { pre: 7552, post: 3194, preRate: 2133, postRate: 926, declinePct: 56.6 },
  outside: { pre: 1024, post: 683, preRate: 289, postRate: 198, declinePct: 31.6 },
};

// ===== What actually got built inside MIN since it took effect =====
// Source: Philadelphia CARTO `permits` (10+ unit Building/Residential-Building projects
// inside the /MIN overlay, permit issued on/after 2022-07-18), classified by program.
// Deduplicated by parcel. Pulled Aug 2026.

export const INSIDE_MIN_BUILT = {
  since: "July 18, 2022",
  projects: 59,
  unitsPermitted: 2833,
  unitsCompleted: 996, // certificate of occupancy issued
  /** Affordable units by source: subsidized (LIHTC/public) vs. the MIN mandate itself */
  affordableSubsidized: 466,
  affordableMandate: 89,
  /** Most recent completed MIN development — 2520 N Front St, CO 2025-09-17 (CARTO). No MIN CO since. */
  lastCompletion: "September 2025",
};

// ===== MIN Project Pipeline (from Planning Department list) =====

export const MIN_PIPELINE = {
  delivered: {
    projects: 4,
    totalUnits: 85,
    /** MIN-attributable affordable units (40% AMI). City 2025 MIR: 19 total MIN units. */
    affordableUnits: 19,
    affordableUnitsNote:
      "City 2025 MIR reports 19 MIN units (40% AMI): 14 new in 2025 + 5 prior. The dual " +
      "MIN;MIHB projects (W Norris, N Front) split affordability between 40% AMI (MIN) and " +
      "50% AMI (MIHB); per-project 'affordable' below is the total across both programs.",
    addresses: [
      { address: "1615 Foulkrod St", units: 23, affordable: 5, cd: 7, program: "MIN", coDate: "2024-08-23" },
      { address: "1611 Foulkrod St", units: 11, affordable: 3, cd: 7, program: "MIN", coDate: "2025-02-20" },
      { address: "300-10 W Norris St", units: 33, affordable: 10, cd: 7, program: "MIN; MIHB", coDate: "2025-05-02" },
      { address: "2520 N Front St", units: 18, affordable: 6, cd: 7, program: "MIN; MIHB", coDate: "2025" },
    ],
  },
  /** Authoritative MIN pipeline per City 2025 MIR, Appendix Table 2 (building permit issued, not yet built) */
  cityPipeline2025: {
    projects: 5,
    affordableUnits: 21,
    addresses: [
      { address: "1450 Grays Ferry Ave", units: 3, affordable: 1, cd: 3, bpYear: 2022 },
      { address: "1931-33 N 2nd St", units: 21, affordable: 5, cd: 7, bpYear: 2024 },
      { address: "239-43 S Farragut St", units: 17, affordable: 4, cd: 3, bpYear: 2025 },
      { address: "2301 Jasper St", units: 15, affordable: 3, cd: 7, bpYear: 2025 },
      { address: "5001-05 Frankford Ave", units: 39, affordable: 8, cd: 7, bpYear: 2025 },
    ],
    note: "First CD3 MIN projects appear here (Grays Ferry, Farragut) — completed MIN remains 100% CD7.",
  },
  underConstruction: {
    projects: 3,
    totalUnits: 56,
    affordableUnits: 15,
    note: "Internal analysis taxonomy; see cityPipeline2025 for the City's authoritative pipeline figures.",
  },
  zoningOnly: {
    total: { projects: 12, totalUnits: 487, affordableUnits: 112 },
    expired: { projects: 3, totalUnits: 35, affordableUnits: 11, note: "Zoning permits expired (no building permit within 3 years per §14-303(6)(d))" },
    stalled: { projects: 3, totalUnits: 327, affordableUnits: 66, note: "18+ months since zoning permit, no building permit filed" },
    recent: { projects: 6, totalUnits: 125, affordableUnits: 35, note: "Less than 18 months since zoning permit" },
    avgMonthsSinceZP: 20.9,
  },
  /** None of the 18 projects match the city's subsidized affordable housing inventory */
  subsidizedProjects: 0,
};

// ===== Addition/Alteration Shift =====

export const AA_SHIFT = {
  insideChange: 6.7, // increased
  outsideChange: -13.2,
  didEffect: 19.9, // positive — developers shifted to conversions
  note: "Large addition/alteration projects increased inside MIN while declining outside — developers shifted to conversions of existing buildings as a workaround for MIN's new construction trigger.",
};

// ===== District Breakdown =====

export const BY_DISTRICT = {
  cd3: {
    name: "District 3",
    councilMember: "Jamie Gauthier",
    allPermitsChange: -21.7,
    controlChange: -6.2,
    largeProjectChange: -50.8,
    controlLargeChange: 0.0,
    entityPermitsChange: -43.8,
    completedUnits: { pre: 3455, post: 324, decline: 91 },
    largPermits: { pre: 61, post: 30 },
  },
  cd7: {
    name: "District 7",
    councilMember: "Quetcy Lozada",
    allPermitsChange: -45.5,
    controlChange: 23.5,
    largeProjectChange: -66.7,
    controlLargeChange: -71.4,
    entityPermitsChange: -51.9,
    completedUnits: { pre: 2750, post: 559, decline: 80 },
    largPermits: { pre: 52, post: 14 },
  },
};

// ===== Hot Submarket =====

export const HOT_SUBMARKET = {
  combined: { inside: -28.3, outside: 50.6, differential: 78.9 },
  cd3: { inside: -16.0, outside: 53.0, differential: 69.0 },
  cd7: { inside: -61.2, outside: 49.0, differential: 110.2 },
};

// ===== Developer Activity =====

export const DEVELOPER_ACTIVITY = {
  pre: { inside: 1171, outside: 866, shareInside: 57.5 },
  post: { inside: 613, outside: 773, shareInside: 44.2 },
  insideDeclinePct: 47.7,
  outsideDeclinePct: 10.7,
  differential: 37.0,
  identifiedFlight: 16,
  pctOfInsideActive: 2.4,
};

// ===== Transit Proximity =====

export const TRANSIT_PROXIMITY = {
  byDistance: [
    { band: "<0.25 mi", insideChange: -46, outsideChange: null, insidePre: 35, insidePost: 17 },
    { band: "0.25–0.5 mi", insideChange: -41, outsideChange: -50, insidePre: 34, insidePost: 18 },
    { band: "0.5–1.0 mi", insideChange: -77, outsideChange: -37, insidePre: 44, insidePost: 9 },
    { band: ">1.0 mi", insideChange: 457, outsideChange: 100, insidePre: 1, insidePost: 5 },
  ],
  allPermitsNearTransit: {
    inside: { pre: 438, post: 389, changePct: -11.2 },
    outside: { pre: 280, post: 376, changePct: 34.3 },
    swingPp: 45.5,
  },
};

// ===== TOD Overlay Failure =====

export const TOD_OVERLAY = {
  totalPermitsInTod: 171,
  shareOfAll: 1.9,
  largeProjectsPre: { permits: 9, units: 435 },
  largeProjectsPost: { permits: 2, units: 61 },
  largeProjectDeclinePct: 78,
  unitDeclinePct: 86,
  gauthierStations: {
    names: ["52nd", "56th", "60th", "63rd"],
    totalPermits: 0,
    note: "Zero building permits — zero pre-MIN, zero post-MIN",
  },
};

// ===== 9-Unit Threshold Gaming =====

export const THRESHOLD_GAMING = {
  postMinInsideNineUnit: 4,
  postMinInsideEightUnit: 5,
  justUnderToJustOverRatio: { pre: 2.28, post: 1.08 },
  finding: "No evidence of threshold gaming. Developers are not downsizing — they are simply not building.",
};

// ===== Parcel Characteristics =====

export const PARCEL_SHIFT = {
  pre: { medianLotSqft: 9652, medianMarketValue: 3749050, entityShare: 79, individualShare: 5 },
  post: { medianLotSqft: 7922, medianMarketValue: 1598000, entityShare: 69, individualShare: 20 },
};

// ===== Zoning Collapse =====

export const ZONING_COLLAPSE = [
  { zone: "CMX-2.5", pre: 19, post: 3, changePct: -84 },
  { zone: "CMX-2", pre: 22, post: 7, changePct: -68 },
  { zone: "CMX-3", pre: 8, post: 2, changePct: -75 },
  { zone: "CMX-4", pre: 10, post: 4, changePct: -60 },
  { zone: "CMX-5", pre: 3, post: 0, changePct: -100 },
  { zone: "IRMX", pre: 15, post: 5, changePct: -67 },
];

// ===== Data Files =====

export const DATA_FILES = [
  { name: "min_permits_enriched_2025.csv", rows: 11431, cols: 18, description: "All permits in CD3+CD7 (2019–2025) with MIN classification, OPA data, and unit counts" },
  { name: "frozen_parcels_inside_min.csv", rows: 1741, cols: null, description: "Addresses inside MIN with no post-MIN development activity" },
  { name: "quarterly-permits.json", rows: 28, cols: null, description: "Quarterly permit counts by inside/outside MIN, for charts" },
];

// ===== MIN parcels by current council district =====
// Count of parcels carrying the /MIN overlay tag, by 2024 council district.
// Source: BPN parcel cache (PWD parcels joined to the City's zoning-overlay and
// council-district layers), written 2026-10-08. 38,507 parcels in all.
export const MIN_PARCELS_BY_DISTRICT = {
  asOf: "October 2026",
  total: 38507,
  d7: 20810,
  d3: 16098,
  d4: 1339,
  d8: 260,
};

// ===== Methodology =====

export const METHODOLOGY = {
  dataSource: "11,431 building permits, Council Districts 3 and 7, January 2019 – December 2025",
  treatment: "Permits inside MIN overlay (spatial join against PCPC Zoning_Overlays shapefile)",
  control: "Permits outside MIN, within the same council districts",
  treatmentDate: "July 18, 2022 (City Council Bill 220519)",
  largeProjectThreshold: "10+ units (the MIN policy trigger)",
  unitCountCoverage: "4,462 of 11,431 permits (39%) have confirmed unit counts; analysis of MIN-regulated projects uses only permits with confirmed ≥10 units",
  counterfactual: "0% growth — flat continuation of pre-MIN rate (deliberately conservative)",
  studyPeriod: "Jan 1, 2019 – Dec 31, 2025 (equal 3.5-year pre/post periods)",
};

// ===== Peer Cities =====

export const PEER_CITIES = {
  portland: {
    name: "Portland, Oregon",
    initialOutcome: "Multifamily permitting fell 40% from 2016 peak; threshold gaming doubled",
    reform: "February 2024 — fully funded ($220K/unit subsidy)",
    result: "By 2025, approved more housing units than any year on record",
    stateAction: "Oregon SB 1521 (March 2026) — passed both chambers, awaiting governor's signature. Would make unfunded IZ illegal in Portland metro.",
  },
  baltimore: {
    name: "Baltimore, Maryland",
    initialOutcome: "34 affordable units in 14 years; $38M in annual tax subsidies produced zero affordable units",
    reform: "2024 — reformed inclusionary law",
    result: "Still recovering from 15 years of failed policy",
    lesson: "Unfunded mandates produce waivers, not housing",
  },
  chicago: {
    name: "Chicago, Illinois",
    initialOutcome: "ARO fee-in-lieu: $175K/unit downtown, $50K in low-income areas",
    reform: "Ongoing — developers routinely pay fee rather than build",
    result: "Only 2,798 affordable units since 2007, concentrated in richest neighborhoods",
    lesson: "Fee structure creates incentive to avoid mandate rather than meet it",
  },
};

// ===== Recommendations =====

export const RECOMMENDATIONS = [
  {
    number: 1,
    title: "Fund the gap",
    description: "Calculate the actual difference between market rents and 40% AMI rents in MIN zones. At current University City market rents (~$2,200/mo for a 1BR) vs. 40% AMI (~$850/mo), the annual per-unit gap is ~$16,200. Over a 15-year compliance period, that's ~$175K–$225K per unit — comparable to Portland's $220K subsidy. Use AHTF, tax abatement savings, and PILOT revenue to close this gap.",
  },
  {
    number: 2,
    title: "Adjust the rates and ratios",
    description: "MIN's 20% at 40% AMI is among the most aggressive unfunded inclusionary requirements in the country. Portland's funded program offers flexibility: 10% at 60% AMI or 20% at 80% AMI. Philadelphia should align set-aside percentages and AMI targets with what the market can deliver, given funding levels.",
  },
  {
    number: 3,
    title: "Expand the TOD radius",
    description: "The current 500-foot TOD overlay is too small to capture meaningful development potential. The TOC bill's quarter-mile radius is a better starting point, but it must be paired with modified affordability requirements — not layered on top of MIN's unfunded mandate.",
  },
  {
    number: 4,
    title: "Require calibration studies",
    description: "Oregon SB 1521 requires jurisdictions to regularly evaluate whether their inclusionary programs are fully funded. Philadelphia should adopt the same self-evaluation requirement, ensuring the affordability mandate never exceeds the available subsidy.",
  },
];
