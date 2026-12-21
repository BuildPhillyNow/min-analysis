/** Mandatory inclusionary programs in four big cities. Sources and check date are in IZ_PROGRAMS_SOURCE. */
export interface IzProgram {
  program: string;
  since: string;
  appliesTo: string;
  required: string;
  offset: string;
  /** "Mandatory" or "Voluntary". */
  type: "Mandatory" | "Voluntary";
  isMin?: boolean;
}

export const IZ_PROGRAMS: IzProgram[] = [
  {
    program: "Philadelphia MIN",
    since: "Since July 2022",
    appliesTo: "10 or more homes inside the overlay",
    required: "20% of homes at 40% of area median income (rentals)",
    offset: "None",
    type: "Mandatory",
    isMin: true,
  },
  {
    program: "Philadelphia voluntary bonus",
    since: "Mixed Income Housing Bonus",
    appliesTo: "Projects that choose it, in zones where it applies",
    required: "At least 10% of homes at 50% or 60% of median income, kept for 50 years, or a payment to the Housing Trust Fund",
    offset: "Extra floor area",
    type: "Voluntary",
  },
  {
    program: "Portland",
    since: "Since 2017; funded in 2024",
    appliesTo: "20 or more homes, citywide",
    required: "20% at 80% of median income, or 10% at 60%",
    offset: "Property tax exemption; Sightline puts it at about $220,000 per affordable home",
    type: "Mandatory",
  },
  {
    program: "Baltimore",
    since: "Since July 2024",
    appliesTo: "20 or more rental homes that get City aid, including tax credits, or a land-use approval",
    required: "10% of homes: half at 50% of median income, half at 60%",
    offset: "Property tax credit for the rent lost",
    type: "Mandatory",
  },
  {
    program: "Chicago",
    since: "2021 rules",
    appliesTo: "10 or more homes that get a zoning entitlement (including floor area bonuses), City land or City financing",
    required: "10% of homes in most of the city, 20% downtown and in areas at risk of displacement, at an average of 60% of median income, for 30 years",
    offset: "None required; at least a quarter of the affordable homes must be built, and a fee of about $50,000 to $175,000 per home covers the rest",
    type: "Mandatory",
  },
  {
    program: "Minneapolis",
    since: "Since 2020",
    appliesTo: "20 or more homes in most of the city",
    required: "8% of homes at 60% of median income, or 4% at 30%, or a fee",
    offset: "Optional tax increment financing if 20% are set aside at 50% for 30 years",
    type: "Mandatory",
  },
  {
    program: "Pittsburgh",
    since: "Since 2019; expanded 2023",
    appliesTo: "20 or more homes in overlay districts (Lawrenceville, Bloomfield, Polish Hill, part of Oakland)",
    required: "10% of homes at 50% of median income (rentals), for 35 years",
    offset: "None found",
    type: "Mandatory",
  },
  {
    program: "Pittsburgh bonus program",
    since: "Council passed Oct. 27, 2026; sent to the Mayor",
    appliesTo: "Projects that opt in, where 4 or more homes are allowed (not the Golden Triangle)",
    required: "10% of homes at 50% of median income (rentals) or 80% (for sale), or 20% for more bonus, for 35 years",
    offset: "2 to 6 bonus points, each worth 15 feet of height",
    type: "Voluntary",
  },
  {
    program: "Detroit",
    since: "Since 2017; amended 2023",
    appliesTo: "20 or more rental homes that get City subsidy or City land",
    required: "20% of homes at 80% of median income",
    offset: "The City subsidy or land the project receives",
    type: "Mandatory",
  },
];

export const IZ_PROGRAMS_NOTE =
  "Baltimore, Chicago and Detroit apply only to projects that get a City benefit; in Baltimore that includes by-right tax credits most large projects use. MIN and Pittsburgh's mandate apply only inside overlay areas. Chicago's and Pittsburgh's mandates, like MIN, come with no required public offset.";

export const IZ_PROGRAMS_SOURCE =
  "City of Philadelphia MIN fact sheet; Portland Housing Bureau; Baltimore Department of Housing and Community Development; City of Chicago ARO rules (2021); City of Minneapolis Community Planning and Economic Development; City of Pittsburgh Department of City Planning; City of Detroit Housing and Revitalization Department; Sightline Institute for Portland's cost estimate. Checked December 2026.";

/** ACS 2025 1-year median gross rent, Census Bureau table B25064, cities over 250,000 people. */
export const PEER_RENTS = {
  philadelphia: 1513,
  baltimore: 1432,
  chicago: 1644,
  portland: 1659,
} as const;
