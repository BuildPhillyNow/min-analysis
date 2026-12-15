/**
 * Every enacted bill that amends § 14-533 (/MIN, Mixed Income Neighborhoods
 * Overlay District), by date passed by Council.
 *
 * Source: Philadelphia City Council Legistar, via BPN's Council legislation
 * archive (titles, actions and certified bill text) and Civus (civus.org),
 * checked Dec. 15, 2026. Same list as the BPN graphic in
 * buildphillynow/deliverables/MIN_BILLS_2026-12.
 *
 * Left out: zoning cleanup bills that only mention /MIN in passing (220418,
 * 250523, 250810). Bill 260517 only renamed /TOD to /TOC inside § 14-533;
 * /MIN's boundaries did not change, so it is not an expansion.
 */

export type MinBillKind =
  | "Created"
  | "Map expansion"
  | "Map update"
  | "Rule change"
  | "Exemption"
  | "Rename";

export interface MinBill {
  file: string;
  passed: string;
  sponsors: string;
  kind: MinBillKind;
  summary: string;
  url: string;
}

export const MIN_BILLS: MinBill[] = [
  {
    file: "210633-A",
    passed: "Dec. 16, 2021",
    sponsors: "Gauthier, Quiñones Sánchez, Johnson",
    kind: "Created",
    summary:
      "Created /MIN in West Philadelphia and University City (including Mantua), Kensington–Fairhill, Frankford–Oxford Circle, Hunting Park and near District 7 El stations.",
    url: "https://civus.org/legislation/210633-A",
  },
  {
    file: "230007",
    passed: "Apr. 13, 2023",
    sponsors: "Gauthier, Jones",
    kind: "Map expansion",
    summary: "Extended the West Philadelphia area along Market Street to 63rd Street, into Haddington (District 4).",
    url: "https://civus.org/legislation/230007",
  },
  {
    file: "230323",
    passed: "June 8, 2023",
    sponsors: "Gauthier",
    kind: "Rule change",
    summary:
      "District 3 only: a developer can meet the affordable requirement by giving part of the lot to the City for affordable homes.",
    url: "https://civus.org/legislation/230323",
  },
  {
    file: "240058",
    passed: "June 13, 2024",
    sponsors: "Gauthier, Landau, O'Rourke, Brooks, Squilla",
    kind: "Rule change",
    summary: "Payment-in-lieu money is to be spent within five years in the same Council district.",
    url: "https://civus.org/legislation/240058",
  },
  {
    file: "240333",
    passed: "Apr. 10, 2025",
    sponsors: "Lozada",
    kind: "Map update",
    summary: "Redrew the illustrative maps to match the new Council district lines.",
    url: "https://civus.org/legislation/240333",
  },
  {
    file: "250372",
    passed: "June 5, 2025",
    sponsors: "Gauthier",
    kind: "Map expansion",
    summary: "Added blocks near 49th Street and Woodland Avenue.",
    url: "https://civus.org/legislation/250372",
  },
  {
    file: "250291",
    passed: "June 12, 2025",
    sponsors: "Gauthier",
    kind: "Exemption",
    summary:
      "Exempted deed-restricted homeownership programs for first-time buyers up to 100% of area median income.",
    url: "https://civus.org/legislation/250291",
  },
  {
    file: "260517",
    passed: "June 11, 2026",
    sponsors: "Johnson",
    kind: "Rename",
    summary:
      "Renamed /TOD to /TOC, which changes which /MIN lots get /TOC rules; /MIN's boundaries did not change.",
    url: "https://civus.org/legislation/260517",
  },
];

/** Introduced but not enacted. */
export const MIN_BILLS_NOT_ENACTED = [
  {
    file: "240248",
    sponsors: "Driscoll",
    status: "Withdrawn",
    summary: "Would have added blocks near Buckius and Tioga streets.",
  },
];
