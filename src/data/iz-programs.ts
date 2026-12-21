/** Mandatory inclusionary programs in four big cities. Sources and check date are in IZ_PROGRAMS_SOURCE. */
export interface IzProgram {
  program: string;
  since: string;
  appliesTo: string;
  required: string;
  offset: string;
  isMin?: boolean;
}

export const IZ_PROGRAMS: IzProgram[] = [
  {
    program: "Philadelphia MIN",
    since: "Since July 2022",
    appliesTo: "10 or more homes inside the overlay",
    required: "20% of homes at 40% of area median income (rentals)",
    offset: "None",
    isMin: true,
  },
  {
    program: "Portland",
    since: "Since 2017; funded in 2024",
    appliesTo: "20 or more homes, citywide",
    required: "20% at 80% of median income, or 10% at 60%",
    offset: "Property tax exemption; Sightline puts it at about $220,000 per affordable home",
  },
  {
    program: "Baltimore",
    since: "Since July 2024",
    appliesTo: "20 or more rental homes that get City aid, including tax credits, or a land-use approval",
    required: "10% of homes: half at 50% of median income, half at 60%",
    offset: "Property tax credit for the rent lost",
  },
  {
    program: "Chicago",
    since: "2021 rules",
    appliesTo: "10 or more homes that get a zoning change or City aid",
    required: "20% downtown and in gentrifying areas, 10% elsewhere, at an average of 60% of median income",
    offset: "None required; developers may pay a fee for up to half the units",
  },
];

export const IZ_PROGRAMS_NOTE =
  "Baltimore and Chicago apply only to projects that get a City benefit. In Baltimore that includes by-right tax credits most large projects use; in Chicago, a zoning change or public financing. MIN and Portland apply to every project above the size threshold.";

export const IZ_PROGRAMS_SOURCE =
  "City of Philadelphia MIN fact sheet; Portland Housing Bureau; Baltimore Department of Housing and Community Development; City of Chicago ARO rules (2021); Sightline Institute for Portland's cost estimate. Checked December 2026.";

/** ACS 2025 1-year median gross rent, Census Bureau table B25064, cities over 250,000 people. */
export const PEER_RENTS = {
  philadelphia: 1513,
  baltimore: 1432,
  chicago: 1644,
  portland: 1659,
} as const;
