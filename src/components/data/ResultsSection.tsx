import { E, drop, r100, sg } from "@/data/evidence";
import { Prose, SectionHead, SubHead } from "./DataParts";
import { ResultCard, ResultHeads, TextCard } from "./ResultParts";
import { SpikyPermitsChart } from "@/components/SpikyPermitsChart";
import HR from "@/data/generated/min-homes-range.json";

const Z = E.zoning;
const U = Z.main.units;
const fmt100 = (n: number) => (n < 0 ? `−${r100(Math.abs(n))}` : r100(n));
const UNITS_SHORT = 4 * (U.insideBase * (1 + U.controlChg / 100) - U.insidePost);
const fmt = (n: number) => n.toLocaleString("en-US");

type Pair = { units: Parameters<typeof ResultCard>[0]["lines"][number]["r"]; projects: Parameters<typeof ResultCard>[0]["lines"][number]["r"] };
const both = (p: Pair) => [{ label: "Homes", r: p.units }, { label: "Projects", r: p.projects }];
const projects = (p: Pair) => [{ label: "Projects", r: p.projects }];

const oddsChip = (o: { or: number; low: number; high: number }) =>
  o.high < 1 ? ("clear" as const) : Math.abs(o.or - 1) <= 0.1 ? ("same" as const) : ("chance" as const);
const OddsLine = ({ label, o }: { label: string; o: { or: number; low: number; high: number } }) => (
  <li>
    <strong>{label}:</strong> {o.or} (range {o.low} to {o.high})
  </li>
);

export const ResultsSection = () => (
  <>
    <SectionHead kicker="Results" title="What the tests show" id="results">
      We ran the same comparison many ways, including the ways that weaken our case. Each card asks one plain question
      and shows how far building fell inside MIN, how far it fell in a comparison area, and whether the difference is
      bigger than chance could explain.
    </SectionHead>

    <div className="bpn-card !pb-4 mb-6">
      <div className="font-(family-name:--font-display) text-lg text-bpn-ink mb-2">How to read each card</div>
      <ul className="text-[14px] leading-relaxed text-bpn-ink space-y-1.5 max-w-[78ch]">
        <li>
          <strong>Change.</strong> How much the yearly count fell from the four years before MIN (July 2016 to July 2020)
          to the four years under it (July 2022 to July 2026). Zoning-permit homes fell{" "}
          {sg(Z.main.units.insideChg)}% inside MIN and {sg(Z.main.units.controlChg)}% in comparable areas.
        </li>
        <li>
          <strong>Gap.</strong> How many percentage points further it fell inside MIN: {Math.abs(Z.main.units.insideChg)}{" "}
          minus {Math.abs(Z.main.units.controlChg)} is <strong>{Z.main.units.gap} points</strong>. A bigger gap means MIN
          areas lost more building than their comparison.
        </li>
        <li>
          <strong>Range.</strong> We reran each test on 3,000 random resamples of census tracts. The line shows where the
          middle 95% of results fell, and the dot is the gap itself. The dashed line is zero. When the range crosses it,
          chance could explain the gap, and the card says <em>Could be chance</em>. <em>About the same</em> means the gap
          is 3 points or less.
        </li>
      </ul>
    </div>

    <SubHead>The main measure: zoning permits</SubHead>
    <Prose>We count a project when it gets its zoning permit, because MIN applies at the zoning stage.</Prose>
    <ResultHeads vs="Comparable areas" />
    <ResultCard
      q="Did MIN areas lose more projects than similar areas?"
      note="All of MIN against census tracts outside it with similar home prices before MIN."
      lines={both(Z.main)}
    />
    <Prose>
      In homes: had zoning permits inside MIN fallen as much as in comparable areas ({drop(Z.main.units.controlChg)}), the
      four years under MIN would have yielded about <strong>{r100(UNITS_SHORT)} more homes</strong> than were proposed,
      roughly {r100(UNITS_SHORT / 4)} a year. Across 3,000 resamples of census tracts, the middle 80% of
      estimates run from about {fmt100(HR.ci80[0])} to {fmt100(HR.ci80[1])} homes, the middle 90% from about{" "}
      {fmt100(HR.ci90[0])} to {fmt100(HR.ci90[1])}, and the middle 95% from about {fmt100(HR.ci95[0])} to{" "}
      {fmt100(HR.ci95[1])}, so only the widest range includes zero. In {Math.round(HR.shareShort * 100)} of every 100
      resamples, MIN areas fell further than comparable areas. We do not claim a particular number of homes was deterred.
    </Prose>
    <Prose>
      The counts are uneven from quarter to quarter, because each quarter holds only a handful of projects. Inside MIN, 3
      of the 24 quarters before MIN had fewer than 100 homes in zoning permits, against 9 of the 17 since. One quarter
      since MIN took effect had none, and the largest recent quarter (340 homes, late 2024) is mostly one project,
      4401 Holden St (327 homes). That is why the ranges on these cards are wide.
    </Prose>
    <div className="mb-6">
      <SpikyPermitsChart />
    </div>

    <SubHead>Does the answer hold up under different choices?</SubHead>
    <ResultHeads vs="Comparison" />
    <ResultCard
      q="What if we leave out the first six months under MIN?"
      note="Most permits issued then had been applied for under the old rules."
      vs="Comparable areas"
      lines={both(Z.excludeFirstSixMonths)}
    />
    <ResultCard
      q="What if we count only applications filed under MIN?"
      note={`The permit number dates the application. ${Z.filedBefore.inside} of ${Z.filedBefore.insidePost} projects inside MIN and ${Z.filedBefore.control} of ${Z.filedBefore.controlPost} in comparable areas were filed before July 18, 2022. The year-by-year maps count projects through December 2026, so they list two more projects inside MIN than this test (one has no tract price to place it in the comparison, one was zoned after July 2026). Counted the same way, 15 of the maps’ 40 were filed before July 18, 2022.`}
      vs="Comparable areas"
      lines={both(Z.filedOnly)}
    />
    <ResultCard
      q="What if we compare with every area outside MIN, not just similar ones?"
      vs="Rest of city"
      lines={both(Z.allOutside)}
    />
    <ResultCard
      q="What if we use only the City's current permit system?"
      note="That system began in March 2020, so 2020 to 2022 becomes the “before” period. It includes the tax-abatement rush, which shrinks the gap."
      vs="Comparable areas"
      lines={both(Z.since2020)}
    />

    <SubHead>Is it the same across MIN?</SubHead>
    <ResultHeads vs="Comparison" />
    <ResultCard
      q="District 3 (West Philadelphia)"
      note="MIN areas in District 3 against comparable areas."
      vs="Comparable areas"
      lines={both(Z.district3)}
    />
    <ResultCard
      q="District 3, only applications filed under MIN"
      vs="Comparable areas"
      lines={both(Z.d3FiledOnly)}
    />
    <ResultCard
      q="District 3 outside University City"
      note="The MIN blocks of District 3 beyond the University City District, such as Mantua and Belmont."
      vs="Comparable areas"
      lines={both(Z.d3OutsideUc)}
    />
    <ResultCard
      q="University City against the Center City core"
      note="Projects in the University City District against projects in the Center City core."
      vs="Center City core"
      lines={both(Z.ucVsCore)}
    />
    <ResultCard
      q="District 7 (Kensington to Frankford)"
      note="Building fell about as much outside MIN as inside it. That is an area-wide slump, not healthy building. District 7 had few large projects before 2020, so the range for homes is very wide."
      vs="Comparable areas"
      lines={[{ label: "Homes", r: Z.district7.units }, { label: "Projects", r: Z.district7.projects }]}
    />

    <SubHead>Does a second way of counting agree? Construction starts</SubHead>
    <Prose>
      Here a project counts when its first building permit starts, not when it is zoned. The gap is smaller, because many
      projects that started under MIN were zoned before it took effect.
    </Prose>
    <ResultHeads vs="Comparison" />
    <ResultCard
      q="Did MIN areas lose more construction starts than similar areas?"
      vs="Comparable areas"
      lines={both(E.main)}
    />
    <ResultCard
      q="What if we leave out the first three months under MIN?"
      vs="Comparable areas"
      lines={both(E.excludeFirstThreeMonths)}
    />
    <ResultCard q="District 3" vs="Comparable areas" lines={projects(E.district3)} />
    <ResultCard q="District 7" vs="Comparable areas" lines={projects(E.district7)} />
    <ResultCard
      q="University City against the Center City core"
      vs="Center City core"
      lines={both(E.ucVsCore)}
    />
    <ResultCard
      q="University City against greater Center City"
      vs="Greater Center City"
      lines={both(E.ucVsGreater)}
    />
    <ResultCard
      q="District 3 outside University City, against greater Center City"
      vs="Greater Center City"
      lines={projects(E.d3OutsideUc)}
    />
    <ResultCard
      q="Only projects with new residential construction"
      vs="Comparable areas"
      lines={projects(E.newResidential)}
    />
    <ResultCard
      q="Just inside the boundary, against just outside it"
      note="Projects inside MIN against the strip within 1,500 feet outside it. If MIN were the cause, building should fall more just inside the line than just outside it."
      vs="Strip outside"
      lines={projects(E.boundary1500)}
    />
    <ResultCard
      q="What if we merge repeat records within two years, not three?"
      vs="Comparable areas"
      lines={projects(E.repeatFilings.within2)}
    />
    <ResultCard
      q="What if we merge repeat records within five years?"
      vs="Comparable areas"
      lines={projects(E.repeatFilings.within5)}
    />
    <ResultCard
      q="What if we do not merge repeat records?"
      note="This overstates the gap: repeat records are more common before 2020 and inside MIN."
      vs="Comparable areas"
      lines={projects(E.repeatFilings.notMerged)}
    />
    <TextCard q="What if we define “comparable” four other ways?">
      The four other definitions are all of the city outside MIN, the full price range of MIN&rsquo;s projects, a narrower
      10th to 90th percentile band, and comparable projects reweighted to match MIN&rsquo;s price mix. The gap in
      projects runs from {E.gapRangeAcrossControls.projects[0]} to {E.gapRangeAcrossControls.projects[1]} points, and in
      homes from {E.gapRangeAcrossControls.units[0]} to {E.gapRangeAcrossControls.units[1]} points.
    </TextCard>

    <SubHead>Two tests that ask different questions</SubHead>
    <TextCard q="Was a site inside MIN less likely to get a project?" chip={oddsChip(E.parcelOdds.matched)}>
      We compared {fmt(E.parcelOdds.sites)} privately owned parcels whose zoning allows 10 or more homes by right,{" "}
      {fmt(E.parcelOdds.sitesInside)} of them inside MIN. The numbers are odds relative to other sites: 1 means equal
      odds, and 0.5 means half as likely. The model uses Build Philly Now&rsquo;s zoning capacity data, which is not part
      of the downloads.
      <ul className="list-disc pl-5 mt-2 space-y-1 marker:text-bpn-green">
        <OddsLine label="Against sites in tracts with similar prices" o={E.parcelOdds.matched} />
        <OddsLine label="Against sites citywide" o={E.parcelOdds.citywide} />
        <OddsLine label="Against sites within 1,500 feet of the boundary (about the same)" o={E.parcelOdds.near1500} />
      </ul>
    </TextCard>
    <TextCard q="Did zoned projects get building permits at the same pace?">
      Of the projects zoned under MIN, <strong>{E.conversion.insideUnderMin.m24}%</strong> inside MIN got a building
      permit within 24 months, against <strong>{E.conversion.controlUnderMin.m24}%</strong> in comparable areas. We found
      no clear difference.
    </TextCard>
  </>
);
