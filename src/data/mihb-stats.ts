/**
 * Mixed Income Housing Bonus (MIHB) program data.
 *
 * Sources:
 * - 2019 Mixed Income Housing Bonus Report (City of Philadelphia DPD)
 * - 2020 Mixed Income Housing Bonus Report (City of Philadelphia DPD)
 * - 2021 Mixed Income Housing Bonus Report (City of Philadelphia DPD)
 * - 2023 Mixed Income Housing Programs Report (City of Philadelphia DPD)
 *
 * MIHB is the voluntary density bonus program (§14-702(7)).
 * MIN is the mandatory overlay (§14-533).
 * Both produce affordable housing, but through fundamentally different mechanisms.
 */

// ===== MIHB Annual Data =====

export const MIHB_ANNUAL = [
  {
    year: 2019,
    projects: 7,
    payments: 2334542,
    affordableUnitsStarted: 4,
    bonusMarketUnits: 66,
    note: "First year of expanded program. 25 total developers.",
  },
  {
    year: 2020,
    projects: 33,
    payments: 3642446,
    affordableUnitsStarted: 17,
    bonusMarketUnits: 160,
    note: "COVID year. 78 total developers. 86% chose fee-in-lieu.",
  },
  {
    year: 2021,
    projects: 90,
    payments: 20344491,
    affordableUnitsStarted: 82,
    bonusMarketUnits: 794,
    note: "Tax abatement rush. 77% chose payment. Formula increased mid-year.",
  },
  {
    year: 2022,
    projects: 7,
    payments: 1276458,
    affordableUnitsStarted: 32,
    bonusMarketUnits: 145,
    note: "Post-abatement crash. MIN takes effect Jul 18. Avg payment $182K.",
  },
  {
    year: 2023,
    projects: 3,
    payments: 7321356,
    affordableUnitsStarted: 48,
    bonusMarketUnits: null,
    note: "Fewer but larger payments ($2.44M avg). Nearly 90% chose low-income.",
  },
  {
    year: 2024,
    projects: null,
    payments: 1500000, // estimated from $36.3M cumulative − $34.9M through 2023
    affordableUnitsStarted: 136,
    bonusMarketUnits: 1060,
    note: "20 projects got CO. 61 aff units created. First MIN CO (1615 Foulkrod).",
  },
];

// ===== MIHB Cumulative (from 2024 report — most recent) =====

export const MIHB_CUMULATIVE = {
  /** Through end of 2024 (from 2024 Mixed Income Housing Programs Report) */
  asOf: "December 2024",
  totalAffordableCreated: 141,
  totalAffordableUnderConstruction: 159,
  totalAffordableCombined: 300,
  totalContributions: 36300000,
  contributionsLabel: "$36.3M",
  /** From 2021 data: ~77% chose fee-in-lieu, ~23% built units on-site */
  feeInLieuPct: 77,
  onSitePct: 23,
  /** Average payments by year */
  avgPayment2022: 182351,
  avgPayment2023: 2440452,
  /** 2024 highlights */
  projectsCompletedIn2024: 20,
  affordableUnitsCreatedIn2024: 61,
  affordableLeasedIn2024: 41,
  projectsUnderConstruction: 22,
  affordableUnderConstruction: 136,
  marketRateUnderConstruction: 1060,
};

// ===== MIHB Fee-in-Lieu Rates (from 2023 report, page 8) =====

export const MIHB_FEE_RATES = {
  /** FAR-bonus zones: CMX-3/4/5/RMX-3 etc */
  farZones: {
    min: { rate: 9, unit: "$/sqft × Total GFA", label: "MIN" },
    mihbLow: { rate: 14.60, unit: "$/sqft × Total GFA", label: "MIHB Low Income" },
    mihbModerate: { rate: 11.30, unit: "$/sqft × Total GFA", label: "MIHB Moderate" },
  },
  /** Density-bonus zones: RM-1, CMX-1/2/2.5 */
  densityZones: {
    min: { rate: 10900, unit: "$/DU × Total DU Allowed", label: "MIN" },
    mihbLow: { rate: 17700, unit: "$/DU × Total DU Allowed", label: "MIHB Low Income" },
    mihbModerate: { rate: 13600, unit: "$/DU × Total DU Allowed", label: "MIHB Moderate" },
  },
};

// ===== Year-by-Year Comparison Table =====
// Affordable units = units with deed restrictions under either program
// Market-rate bonus = additional units enabled by the density/FAR bonus
// Sources: Annual Mixed Income Housing Program Reports (2019–2024)

export const YEAR_BY_YEAR = [
  {
    year: 2019,
    mihb: { affordableBP: 4, affordableCO: 0, marketRateBonus: 66, revenue: 2300000 },
    min: { affordableBP: 0, affordableCO: 0, marketRate: 0, revenue: 0, note: "Not yet enacted" },
  },
  {
    year: 2020,
    mihb: { affordableBP: 17, affordableCO: 4, marketRateBonus: 160, revenue: 3600000 },
    min: { affordableBP: 0, affordableCO: 0, marketRate: 0, revenue: 0, note: "Not yet enacted" },
  },
  {
    year: 2021,
    mihb: { affordableBP: 82, affordableCO: 7, marketRateBonus: 794, revenue: 20300000 },
    min: { affordableBP: 0, affordableCO: 0, marketRate: 0, revenue: 0, note: "Passed Dec 16, 2021" },
  },
  {
    year: 2022,
    mihb: { affordableBP: 32, affordableCO: 7, marketRateBonus: 145, revenue: 1300000 },
    min: { affordableBP: 0, affordableCO: 0, marketRate: 0, revenue: 0, note: "Takes effect Jul 18. 1 ZP issued Oct." },
  },
  {
    year: 2023,
    mihb: { affordableBP: 48, affordableCO: 20, marketRateBonus: null, revenue: 7300000 },
    min: { affordableBP: 5, affordableCO: 0, marketRate: 18, revenue: 0, note: "1615 Foulkrod BP issued (23u total, 5 aff)" },
  },
  {
    year: 2024,
    mihb: { affordableBP: 136, affordableCO: 61, marketRateBonus: 1060, revenue: 1500000 },
    min: { affordableBP: 11, affordableCO: 5, marketRate: 41, revenue: 0, note: "2 more reach BP. First CO: 1615 Foulkrod (5 aff units leased)" },
  },
];

export const CUMULATIVE_COMPARISON = {
  mihb: {
    affordableCreated: 141,
    affordableUnderConstruction: 159,
    affordableTotal: 300,
    totalRevenue: 36300000,
    revenueLabel: "$36.3M",
    marketRateBonusUnits: "1,000+",
    programYears: "2019–2024 (6 years)",
  },
  min: {
    affordableDelivered: 18,
    affordableUnderConstruction: 15,
    affordablePaperOnly: 112,
    totalRevenue: 0,
    revenueLabel: "$0",
    estimatedUnitsLost: 3000,
    estimatedAffordableLost: 600,
    programYears: "Jul 2022–2024 (2.5 years)",
  },
};

// ===== MIN vs MIHB Comparison =====

export const MIN_VS_MIHB = {
  mihb: {
    name: "Mixed Income Housing Bonus (MIHB)",
    type: "Voluntary incentive",
    mechanism: "Density bonus in exchange for affordable units or payment to Housing Trust Fund",
    geography: "Citywide",
    affordableDelivered: 141,
    affordableUnderConstruction: 159,
    affordableCombined: 300,
    revenueToCity: 36300000,
    revenueLabel: "$36.3M",
    feeInLieuAvailable: true,
    effectOnProduction: "Incentivizes additional density — developers build MORE because of the program",
    affordabilityLevel: "50% or 60% AMI (developer chooses)",
    setAsidePct: 10,
  },
  min: {
    name: "Mixed Income Neighborhoods Overlay (MIN)",
    type: "Mandatory requirement",
    mechanism: "20% affordability mandate on 10+ unit projects, no public subsidy",
    geography: "Parts of Council Districts 3 and 7",
    affordableDelivered: 18,
    affordableUnderConstruction: 15,
    affordablePaperOnly: 112,
    revenueToCity: 0,
    revenueLabel: "$0",
    feeInLieuAvailable: false,
    effectOnProduction: "Deters construction — developers build LESS or not at all",
    affordabilityLevel: "40% AMI (no choice)",
    setAsidePct: 20,
  },
};

// ===== Lost MIHB Revenue Estimate =====
// MIN banned the fee-in-lieu option in CD3+CD7.
// If lost projects had been built under MIHB instead:

export const LOST_REVENUE = {
  /** From our DiD analysis: ~3,000 lost units (trimmed mean) */
  lostUnits: 3000,
  /** MIHB fee for density zones: $10,900/DU (MIN rate, most conservative) */
  perUnitFee: 10900,
  /** Estimated lost HTF revenue */
  estimatedLostRevenue: 32700000,
  estimatedLostRevenueLabel: "~$32.7M",
  /** At ~$15,000 per BSRP grant */
  bsrpGrantSize: 15000,
  /** Households that could have received home repairs */
  householdsHelped: 2180,
  /** Basic Systems Repair Program grant maximum */
  bsrpMaxGrant: 20000,
  /** Note about the estimate */
  note: "Conservative estimate using the MIN fee rate ($10,900/DU), which is lower than the MIHB rate ($13,600–$17,700/DU). If developers had paid at the MIHB low-income rate, the lost revenue would be $53M+.",
  /** Alternative calculation at MIHB Low Income rate */
  atMihbLowRate: {
    perUnitFee: 17700,
    estimatedLostRevenue: 53100000,
    householdsHelped: 3540,
  },
};

/**
 * CD3+CD7 specific lost revenue analysis.
 *
 * This is NOT the citywide MIHB revenue — MIN only applies in CD3+CD7.
 * We can't blame MIN for the citywide MIHB revenue drop (which was driven
 * by the tax abatement phaseout). But we CAN estimate what CD3+CD7 would
 * have contributed to the HTF if MIN hadn't banned the fee-in-lieu option.
 *
 * The HOME bond (Neighborhood Preservation Initiative, 2023) borrowed
 * $400M+ for housing programs. MIHB revenue comes to the city for free.
 * Every dollar MIN suppressed had to be borrowed at municipal bond rates instead.
 */
export const CD3_CD7_LOST_REVENUE = {
  /** Our DiD analysis: ~3,000 units lost inside MIN (trimmed mean) */
  lostUnitsInsideMin: 3000,
  /** Not all lost units would have used MIHB — ~77% chose fee-in-lieu citywide */
  feeInLieuRate: 0.77,
  /** Units that would have paid fee: 3,000 × 77% = ~2,310 */
  estimatedFeePayingUnits: 2310,
  /** Conservative fee: $10,900/DU (MIN rate for density zones) */
  conservativeFee: 10900,
  /** Conservative lost revenue: 2,310 × $10,900 = ~$25.2M */
  conservativeLostRevenue: 25179000,
  conservativeLostRevenueLabel: "~$25M",
  /** At MIHB rate: 2,310 × $17,700 = ~$40.9M */
  mihbRateLostRevenue: 40887000,
  mihbRateLostRevenueLabel: "~$41M",
  /** BSRP equivalents at $15K/grant */
  conservativeBsrpGrants: 1679,
  mihbRateBsrpGrants: 2726,
  /** HOME bond comparison */
  homeBond: {
    totalBorrowed: 400000000,
    borrowingCostNote: "Municipal bonds carry interest costs; MIHB revenue is free",
    annualDebtService: "~$25M/year (estimated 30-year bond at ~4.5%)",
  },
};

// ===== Banned Density Bonuses =====
// MIN blocks access to floor area bonuses for CMX-3/4/5/RMX-3.
// These bonuses are the mechanism through which MIHB generates both
// affordable units AND fee-in-lieu revenue.

export const BANNED_BONUSES = {
  blockedZones: ["CMX-3", "CMX-4", "CMX-5", "RMX-3"],
  blockedBonusTypes: [
    { name: "Public Space", section: "§14-702(6)", note: "Only available if Mixed Income Housing bonus is also earned" },
    { name: "Transit Improvements", section: "§14-702(8)", note: "Only available if Mixed Income Housing bonus is also earned" },
    { name: "Underground Parking", section: "§14-702(9)", note: "Only available if Mixed Income Housing bonus is also earned" },
    { name: "Green Building", section: "§14-702(10)", note: "Only available if Mixed Income Housing bonus is also earned" },
  ],
  /** The 30% FAR bonus from TOC is also blocked per §14-513(5)(a)(.2) */
  tocFarBonusBlocked: true,
  /** From our TOC analysis: 1,364 units lost to FAR bonus blocking alone */
  tocUnitsBlockedByFar: 1364,
  explanation: "MIN does not just impose an affordability mandate — it also blocks access to the floor area bonuses that are the primary mechanism for MIHB revenue generation. In CMX-3/4/5/RMX-3 zones, developers cannot earn any bonus except Mixed Income Housing, and only if they meet MIN's 20% at 40% AMI threshold first. This creates a catch-22: the bonus that would make the project economically viable is conditioned on meeting an affordability requirement that makes the project economically unviable.",
};
