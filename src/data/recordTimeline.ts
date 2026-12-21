/**
 * Dated statements and records about MIN, set beside the bill history in timeline.ts.
 * Every entry was read at its source (page, PDF or the speaker's own post); a source that
 * could not be read is left out. "office" entries are what Councilmember Gauthier or her
 * office said; "record" entries are what the reporting or the City's own reports showed.
 */

export type RecordSide = "office" | "record";

export interface RecordSource {
  label: string;
  url: string;
}

export interface RecordCard {
  side: RecordSide;
  text: string;
  sources: RecordSource[];
}

export interface RecordEvent {
  /** ISO date, used for sorting. */
  iso: string;
  /** Shown to the reader. */
  label: string;
  cards: RecordCard[];
}

const CITY_2025 = { label: "City of Philadelphia, 2025 Mixed Income Housing Programs report", url: "https://www.phila.gov/media/20260807140407/MIR_2025_FINAL.pdf" };
const CITY_2024 = { label: "City of Philadelphia, 2024 Mixed Income Housing Programs report", url: "https://www.phila.gov/media/20250610111120/MIR_2024_Final.pdf" };

export const RECORD_EVENTS: RecordEvent[] = [
  {
    iso: "2022-07-18",
    label: "July 18, 2022",
    cards: [
      {
        side: "record",
        text: "MIN applies to developments whose zoning permit application was submitted after this date. It requires 20% of the homes in projects of 10 or more to be affordable at 40% of area median income.",
        sources: [CITY_2025],
      },
    ],
  },
  {
    iso: "2022-09-16",
    label: "Sept. 16, 2022",
    cards: [
      {
        side: "office",
        text: "Two months in, Gauthier says inclusionary zoning needs time and space to play out, and plans only minor changes.",
        sources: [{ label: "Inquirer, Sept. 16, 2022", url: "https://www.inquirer.com/real-estate/housing/affordable-housing-darrell-clarke-development-philadelphia-20220916.html" }],
      },
      {
        side: "record",
        text: "María Quiñones Sánchez, the bill's co-sponsor, says the cost of construction is higher now and acknowledges that some developers have said they cannot meet the 20% requirement.",
        sources: [{ label: "Inquirer, Sept. 16, 2022", url: "https://www.inquirer.com/real-estate/housing/affordable-housing-darrell-clarke-development-philadelphia-20220916.html" }],
      },
    ],
  },
  {
    iso: "2024-02-26",
    label: "Feb. 26, 2024",
    cards: [
      {
        side: "office",
        text: "Gauthier posts a 19-month progress report. Its graphic counts 67 homes (20 affordable) as “shovel ready (building permits granted),” 128 homes (29 affordable) as “approved projects (zoning permits granted),” and 283-plus homes (111-plus affordable) as “in the pipeline (permit applications).” The headline is 160-plus affordable homes.",
        sources: [{ label: "Gauthier on X, Feb. 26, 2024", url: "https://x.com/CouncilmemberJG/status/1762116627301032149" }],
      },
    ],
  },
  {
    iso: "2024-04-30",
    label: "Apr. 30, 2024",
    cards: [
      {
        side: "record",
        text: "In a sworn affidavit filed in a Right-to-Know appeal, Andrew Goodman, the Council office's director of equitable development, says the list of addresses behind the “in the pipeline” tier of the February graphic was from Goodman's own notes. Goodman says some, but not all, of those addresses had applied for zoning permits, that Goodman was the one who characterized them as in the pipeline for affordable housing, and that the notes went only to the Councilmember and two other employees. The requester, Megan Shannon, posted the affidavit and the seven addresses.",
        sources: [
          { label: "Shannon on X, Apr. 30, 2024", url: "https://x.com/MeganKShannon_/status/1785407875206017311" },
          { label: "Shannon on X, July 2, 2024", url: "https://x.com/MeganKShannon_/status/1808215560616026143" },
        ],
      },
    ],
  },
  {
    iso: "2024-05-22",
    label: "May 22, 2024",
    cards: [
      {
        side: "office",
        text: "Gauthier says the private market can still profit while keeping 20% of homes deeply affordable, and that she always knew developers would need time to adjust. The example is 5235 Chestnut Street: 204 apartments, 41 of them affordable.",
        sources: [{ label: "Inquirer, May 22, 2024", url: "https://www.inquirer.com/real-estate/housing/affordable-housing-west-philadelphia-apartments-public-transit-20240522.html" }],
      },
      {
        side: "record",
        text: "The same article quotes the developer: making the numbers work for the project is “extremely challenging.”",
        sources: [{ label: "Inquirer, May 22, 2024", url: "https://www.inquirer.com/real-estate/housing/affordable-housing-west-philadelphia-apartments-public-transit-20240522.html" }],
      },
    ],
  },
  {
    iso: "2025-04-03",
    label: "Apr. 3, 2025",
    cards: [
      {
        side: "record",
        text: "Gauthier introduces legislation to exempt Turn the Key projects, the City's program that sells homes on vacant City-owned lots, from MIN. Some developers had split proposals into two projects to stay under the threshold.",
        sources: [{ label: "WHYY, Apr. 3, 2025", url: "https://whyy.org/articles/philadelphia-city-council-zoning-turn-key/" }],
      },
    ],
  },
  {
    iso: "2025-06-10",
    label: "June 2025",
    cards: [
      {
        side: "record",
        text: "The City's 2024 report, posted this month, says the first MIN project to finish construction leased all five of its affordable homes to households using Housing Choice Vouchers.",
        sources: [CITY_2024],
      },
    ],
  },
  {
    iso: "2025-11-13",
    label: "Nov. 13, 2025",
    cards: [
      {
        side: "office",
        text: "Gauthier's office gives Bisnow City planning data: 67 homes delivered since 2022 (21 affordable), 56 under construction (15 affordable) and 673 permitted (191 affordable). A spokesperson says it would be disingenuous to compare today's pace of development with four years ago and say MIN caused the change. Gauthier says the full impact of a policy of this scale cannot be assessed for many years and that people must be patient.",
        sources: [{ label: "Bisnow, Nov. 13, 2025", url: "https://www.bisnow.com/news/philadelphia/multifamily/mixed-income-neighborhood-overlay-west-philly-jamie-gauthier-131878" }],
      },
      {
        side: "record",
        text: "Two developers tell Bisnow the requirement makes projects hard to finance. One, the president of Haverford Square Properties, says the firm “just stopped looking at deals” and moved its offices out of her district. The same article notes that multifamily construction fell citywide over the period.",
        sources: [{ label: "Bisnow, Nov. 13, 2025", url: "https://www.bisnow.com/news/philadelphia/multifamily/mixed-income-neighborhood-overlay-west-philly-jamie-gauthier-131878" }],
      },
    ],
  },
  {
    iso: "2026-08-07",
    label: "Aug. 2026",
    cards: [
      {
        side: "record",
        text: "The City's 2025 report counts four completed MIN developments (85 homes) and 19 MIN affordable homes at the 40% limit: 5 finished in 2024 and 14 in 2025. Its appendix lists 24 affordable homes in the same four developments; two of them also carry units at the voluntary bonus's 50% limit, which do not count toward MIN. The City documents that the 5 finished in 2024 went to voucher households; it does not report the 14 finished in 2025 that way. Five more developments (21 affordable homes) are approved for construction and not yet built.",
        sources: [CITY_2025],
      },
    ],
  },
];
