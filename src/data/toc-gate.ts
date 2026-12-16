/**
 * Homes that current zoning allows on underused lots within a quarter mile of the 13 stations the /TOC bills
 * designate (Market-Frankford Line), and how many of those homes sit inside MIN. An underused lot uses less than
 * about a third of what zoning allows and is under 20,000 sq ft. These are zoning capacity figures, not forecasts.
 * Source: Build Philly Now's /TOC analysis (philly-toc.netlify.app, Impact Analysis).
 */
export type TocStation = { name: string; allowed: number; behind: number };

export const TOC_STATIONS: TocStation[] = [
  { name: "46th Street", allowed: 3527, behind: 3527 },
  { name: "52nd Street", allowed: 1436, behind: 1412 },
  { name: "Frankford Transportation Center", allowed: 1981, behind: 1860 },
  { name: "56th Street", allowed: 3984, behind: 3652 },
  { name: "Berks", allowed: 1016, behind: 907 },
  { name: "60th Street", allowed: 1329, behind: 735 },
  { name: "Huntingdon", allowed: 602, behind: 332 },
  { name: "Kensington-Allegheny", allowed: 1652, behind: 817 },
  { name: "Somerset", allowed: 1039, behind: 487 },
  { name: "63rd Street", allowed: 870, behind: 339 },
  { name: "Tioga", allowed: 951, behind: 272 },
  { name: "Erie-Torresdale", allowed: 3962, behind: 587 },
  { name: "Spring Garden", allowed: 3005, behind: 0 },
];

export const TOC_GATE = {
  allowed: 24759,
  behind: 14565,
  lotsBehind: 871,
  /** Parcels inside the designated /TOC overlay that are also inside MIN (parcel table, Dec. 2026). */
  overlayParcels: 23952,
  overlayParcelsInMin: 12398,
  /** All 98 rail stations. */
  allStationsAllowed: 129528,
  allStationsBehind: 28920,
};
