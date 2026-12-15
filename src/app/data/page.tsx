import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { DataTable } from "@/components/ui/DataTable";
import { DATA_FILES } from "@/data/min-stats";
import { E, drop, sg, spansZero, gapText } from "@/data/evidence";
import calc from "@/data/generated/min-calculator.json";
import HOODS from "@/data/generated/min-neighborhoods.json";
import CONV from "@/data/generated/min-conversions.json";
import CMP from "@/data/generated/min-comparable.json";
import { ComparableAreasMap } from "@/components/ComparableAreasMap";
import { RentRungsChart } from "@/components/RentRungsChart";

const z = (r: { gapLow: number; gapHigh: number }) => (spansZero(r) ? "; the range includes zero" : "");

const fmt = (n: number) => n.toLocaleString();
const Z = E.zoning;
const zr = (x: { insideChg: number; controlChg: number; gap: number; gapLow: number; gapHigh: number }) =>
  `−${drop(x.insideChg)} against −${drop(x.controlChg)}; gap ${gapText(x)}${z(x)}`;

export default function DataPage() {
  return (
    <>
      <PageHero
        title="Data &amp; Methodology"
        subtitle="The datasets, code and methods behind this analysis, and the results that cut against its findings."
      />

      {/* Downloads */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Data Downloads
          </h2>
          <p className="text-gray-700 mb-6">
            The datasets behind the comparisons on this site are available for
            download. The first three were built from City permit records in November
            and December 2026 and are the basis of the current findings. The last three
            belong to the earlier version of the analysis and are kept for reference.
          </p>
          <a
            href="https://github.com/BuildPhillyNow/min-analysis"
            className="flex items-center justify-between gap-4 mb-6 rounded-r-md border-l-4 border-bpn-green bg-bpn-card px-5 py-4 hover:bg-white/60"
          >
            <span>
              <span className="block font-(family-name:--font-display) font-bold text-gray-900">
                Code and data on GitHub
              </span>
              <span className="block text-sm text-gray-600">
                The scripts that build every figure on this site, with the datasets they use:{" "}
                <span className="whitespace-nowrap">github.com/BuildPhillyNow/min-analysis</span>
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-bpn-green">View on GitHub &rarr;</span>
          </a>

          <div className="space-y-4">
            {DATA_FILES.map((file) => (
              <div
                key={file.name}
                className="bg-bpn-card rounded-lg p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="font-mono text-sm font-semibold text-gray-800">
                    {file.name}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{file.description}</p>
                  {file.rows && (
                    <span className="text-xs text-gray-500">
                      {file.rows.toLocaleString()} rows
                      {file.cols ? ` × ${file.cols} columns` : ""}
                    </span>
                  )}
                </div>
                <a
                  href={`/data/${file.name}`}
                  className="shrink-0 px-3 py-1.5 bg-bpn-green text-white rounded text-xs font-medium hover:bg-bpn-green-dark transition-colors"
                  download
                >
                  Download
                </a>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Questions about the files? Contact{" "}
            <a href="mailto:jon@buildphillynow.org" className="underline">
              jon@buildphillynow.org
            </a>.
          </p>
        </div>
      </PageSection>

      {/* Methodology */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Methodology
          </h2>
          <p className="text-gray-700 mb-4">
            The analysis was rebuilt in November 2026 and revised on December 15, 2026
            (see Limitations). It asks one question: after MIN
            took effect, did housing projects of 10 or more homes become scarcer inside
            the overlay than in comparable parts of the city? MIN applies only to zoning
            applications filed on or after July 18, 2022, so the main measure counts
            projects when they receive their zoning permit. Construction starts, counted
            by building permit, are a second check.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-6 mb-3">
            Main measure: zoning permits
          </h3>
          <DataTable
            headers={["Element", "Detail"]}
            rows={[
              ["Permits", "City zoning permits for new construction or an addition: the current types (New construction, addition, GFA change; Combined Lot Line Relocation and New Development) and, before the City's March 2020 permit system, the legacy types (ZP_ZON/USE and ZP_ZONING, NEWCON and ADD). Conversions that need only a change-of-use permit are not included."],
              ["Projects", "Zoning permits on the same parcel within three years of each other are one project, dated by the first"],
              ["Homes per project", "The largest dwelling-unit count written on the project's zoning permits; if none, the largest unit count in Build Philly Now's project records for the parcel. Projects of 10+ homes only."],
              ["Before, rush and under MIN", `${E.baseline}; July 2020 to July 2022 (the abatement rush, shown but not used); ${E.post}`],
              ["Inside MIN", "The permit's location is inside the MIN boundary in force on the permit date"],
              ["Comparable areas, uncertainty", "As for construction starts, below"],
              ["Projects under MIN", `${Z.main.nInsidePost} inside MIN, ${Z.main.nControlPost} in comparable areas`],
            ]}
          />

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Second check: construction starts
          </h3>

          <DataTable
            headers={["Element", "Detail"]}
            rows={[
              ["Projects", `${fmt(E.cohortProjects)} housing and mixed-use projects of 10+ homes citywide that started between July 2012 and July 2026`],
              ["What a project is", "Build Philly Now's grouping of City permits into developments. The City's records can show one development several times: once at the zoning stage and again at the building stage, or once per building permit, most often before 2020. Records on the same parcel or address that start within three years of each other are merged into one project. A project starts on the date of its first permit, usually the zoning permit."],
              ["Homes per project", "The largest unit count on the project's permits, from City unit fields and permit text. Coverage is 76% to 82% of housing projects in every year since 2012."],
              ["Before", `${E.baseline}: the four years before the tax-abatement deadlines of 2020 and 2021 pulled projects forward`],
              ["Under MIN", `${E.post}`],
              ["Inside MIN", "The project's parcel is inside the MIN boundary in force when the project started (the original 2022 boundary; plus the 54th to 63rd Street corridor from April 25, 2023)"],
              ["Comparable areas", "Projects outside MIN in census tracts whose median home sale price per square foot, July 2016 to July 2020, falls between the 5th and 95th percentile of the tracts where MIN projects sit"],
              ["Uncertainty", "95% ranges from resampling census tracts 3,000 times"],
            ]}
          />

          <h3 id="comparable-areas" className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3 scroll-mt-24">
            What the comparable areas are
          </h3>
          <p className="text-gray-700 text-sm mb-3">
            Every comparison on this site sets MIN against the parts of the city outside it where homes sold for about
            the same price before MIN. We rank census tracts by median home sale price per square foot from July 2016 to
            July 2020. The comparable areas are the <strong>{CMP.tracts} tracts</strong> outside MIN priced between{" "}
            <strong>${CMP.lo} and ${CMP.hi}</strong> a square foot, the range that covers the middle 90% of MIN&rsquo;s
            projects. They hold {fmt(CMP.projects)} projects of 10+ homes since 2016.
          </p>
          <ComparableAreasMap />
          <ul className="list-disc pl-5 text-gray-700 text-sm space-y-2 mb-3">
            <li>
              <strong>Where their projects are:</strong>{" "}
              {CMP.projectHoods.slice(0, 10).map((h) => `${h.name} (${h.projects})`).join(", ")}. Parts of Kensington
              outside MIN count as comparable.
            </li>
            <li>
              <strong>Left out as pricier than MIN:</strong> {CMP.above.slice(0, 10).join(", ")}.
            </li>
            <li>
              <strong>Left out as cheaper than MIN:</strong> {CMP.below.slice(0, 10).join(", ")}.
            </li>
            <li>
              <strong>Other definitions.</strong> Against all of the city outside MIN, the zoning-permit gap in homes is{" "}
              {gapText(Z.allOutside.units)}. In the construction-starts check, all of the city outside MIN, the full price
              range of MIN&rsquo;s projects, a narrower 10th to 90th percentile band, and comparable projects reweighted to
              match MIN&rsquo;s price mix give gaps of {E.gapRangeAcrossControls.projects[0]} to{" "}
              {E.gapRangeAcrossControls.projects[1]} points in projects.
            </li>
          </ul>
          <p className="text-sm text-gray-600 mb-2">
            Tract list with prices and sale counts:{" "}
            <a href="/data/comparable_tracts.csv" className="text-bpn-green-dark underline">comparable_tracts.csv</a>.
            Tracts are the City&rsquo;s 2010 census tracts; a tract mostly inside MIN is left out.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Results, including the ones that cut the other way
          </h3>
          <DataTable
            headers={["Test", "Result"]}
            rows={[
              ["Homes in zoning permits, MIN against comparable areas", zr(Z.main.units)],
              ["Projects in zoning permits", zr(Z.main.projects)],
              ["Zoning permits, leaving out the first six months under MIN", `Homes: gap ${gapText(Z.excludeFirstSixMonths.units)}; projects: ${gapText(Z.excludeFirstSixMonths.projects)}`],
              ["Zoning permits, against all areas outside MIN", `Homes: gap ${gapText(Z.allOutside.units)}; projects: ${gapText(Z.allOutside.projects)}`],
              ["Zoning permits, current permit system only (2020–22 as the before period)", `Homes: gap ${gapText(Z.since2020.units)}; projects: ${gapText(Z.since2020.projects)}`],
              ["Zoning permits, District 3", `Homes: ${zr(Z.district3.units)}; projects: gap ${gapText(Z.district3.projects)}`],
              ["Zoning permits, University City against the Center City core", `Homes: ${zr(Z.ucVsCore.units)}; projects: gap ${gapText(Z.ucVsCore.projects)}`],
              ["Zoning permits, District 3 outside University City", `Homes: gap ${gapText(Z.d3OutsideUc.units)}; projects: ${gapText(Z.d3OutsideUc.projects)}`],
              ["Zoning permits, only applications filed under MIN (dated by permit number)", `Homes: gap ${gapText(Z.filedOnly.units)}; projects: ${gapText(Z.filedOnly.projects)}. ${Z.filedBefore.inside} of ${Z.filedBefore.insidePost} projects inside MIN and ${Z.filedBefore.control} of ${Z.filedBefore.controlPost} in comparable areas were filed before July 18, 2022`],
              ["Zoning permits, District 3, only applications filed under MIN", `Homes: gap ${gapText(Z.d3FiledOnly.units)}; projects: ${gapText(Z.d3FiledOnly.projects)}`],
              ["Zoning permits, District 7", `Homes: −${drop(Z.district7.units.insideChg)} against −${drop(Z.district7.units.controlChg)}; no difference, because permits fell sharply inside and outside MIN alike (an area-wide slump, not healthy building). Too few projects before 2020 for a usable range.`],
              ["Construction starts, MIN against comparable areas", `−${drop(E.main.projects.insideChg)} against −${drop(E.main.projects.controlChg)}; gap ${E.main.projects.gap} points (${sg(E.main.projects.gapLow)} to ${E.main.projects.gapHigh}); the range includes zero`],
              ["Homes in those projects", `−${drop(E.main.units.insideChg)} against −${drop(E.main.units.controlChg)}; gap ${E.main.units.gap} points (${sg(E.main.units.gapLow)} to ${E.main.units.gapHigh})${z(E.main.units)}`],
              ["Four other definitions of comparable areas", `Gaps of ${E.gapRangeAcrossControls.projects[0]} to ${E.gapRangeAcrossControls.projects[1]} points (projects) and ${E.gapRangeAcrossControls.units[0]} to ${E.gapRangeAcrossControls.units[1]} (homes)`],
              ["Leaving out the first three months under MIN", `Gaps of ${E.excludeFirstThreeMonths.projects.gap} points (projects) and ${E.excludeFirstThreeMonths.units.gap} (homes)`],
              ["District 3", `Gap ${E.district3.projects.gap} points (${sg(E.district3.projects.gapLow)} to ${E.district3.projects.gapHigh})${z(E.district3.projects)}`],
              ["District 7", `Gap ${E.district7.projects.gap} points (${sg(E.district7.projects.gapLow)} to ${E.district7.projects.gapHigh})${z(E.district7.projects)}`],
              ["If repeat records are merged within two years, or within five", `Gaps of ${E.repeatFilings.within2.projects.gap} and ${E.repeatFilings.within5.projects.gap} points (projects); ${E.repeatFilings.within2.units.gap} and ${E.repeatFilings.within5.units.gap} (homes)`],
              ["If repeat records are not merged", `Gap ${E.repeatFilings.notMerged.projects.gap} points (${sg(E.repeatFilings.notMerged.projects.gapLow)} to ${E.repeatFilings.notMerged.projects.gapHigh}). This overstates the gap: repeat records are more common before 2020 and inside MIN.`],
              ["University City (MIN inside the University City District) against the Center City core", `−${drop(E.ucVsCore.projects.insideChg)} against −${drop(E.ucVsCore.projects.controlChg)}; gap ${E.ucVsCore.projects.gap} points (${sg(E.ucVsCore.projects.gapLow)} to ${E.ucVsCore.projects.gapHigh})${z(E.ucVsCore.projects)}; homes ${E.ucVsCore.units.gap} points (${sg(E.ucVsCore.units.gapLow)} to ${E.ucVsCore.units.gapHigh})`],
              ["University City against greater Center City", `Gap ${E.ucVsGreater.projects.gap} points (${sg(E.ucVsGreater.projects.gapLow)} to ${E.ucVsGreater.projects.gapHigh})${z(E.ucVsGreater.projects)}; homes ${E.ucVsGreater.units.gap} points (${sg(E.ucVsGreater.units.gapLow)} to ${E.ucVsGreater.units.gapHigh})${z(E.ucVsGreater.units)}`],
              ["Projects that include new residential construction only", `Gap ${E.newResidential.projects.gap} points (${sg(E.newResidential.projects.gapLow)} to ${E.newResidential.projects.gapHigh})${z(E.newResidential.projects)}`],
              ["Within 1,500 feet of the MIN boundary, inside against outside", `−${drop(E.boundary1500.projects.insideChg)} against −${drop(E.boundary1500.projects.controlChg)}; gap ${E.boundary1500.projects.gap} points (${sg(E.boundary1500.projects.gapLow)} to ${E.boundary1500.projects.gapHigh}); no clear difference`],
              ["District 3 outside University City against greater Center City", `Gap ${E.d3OutsideUc.projects.gap} points (${sg(E.d3OutsideUc.projects.gapLow)} to ${E.d3OutsideUc.projects.gapHigh})${z(E.d3OutsideUc.projects)}`],
              ["Site-by-site model, tracts with similar prices", `A MIN site's odds of getting a project, relative to other sites: ${E.parcelOdds.matched.or} (${E.parcelOdds.matched.low} to ${E.parcelOdds.matched.high})`],
              ["Site-by-site model, citywide", `A MIN site's odds of getting a project, relative to other sites: ${E.parcelOdds.citywide.or} (${E.parcelOdds.citywide.low} to ${E.parcelOdds.citywide.high})`],
              ["Site-by-site model, within 1,500 feet of the boundary", `${E.parcelOdds.near1500.or} (${E.parcelOdds.near1500.low} to ${E.parcelOdds.near1500.high}); no difference`],
              ["Zoning permit to building permit within 24 months, under MIN", `${E.conversion.insideUnderMin.m24}% inside MIN, ${E.conversion.controlUnderMin.m24}% in comparable areas; no difference`],
            ]}
          />
          <p className="text-sm text-gray-600 mt-3">
            The site-by-site model covers {fmt(E.parcelOdds.sites)} privately owned
            parcels whose zoning allows 10 or more homes by right,{" "}
            {fmt(E.parcelOdds.sitesInside)} of them inside MIN. It uses Build Philly
            Now&rsquo;s zoning capacity data, which is not part of the downloads.
          </p>

          <h3 id="neighborhoods" className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            By neighborhood
          </h3>
          <p className="text-gray-700 text-sm mb-3">
            Projects of 10+ homes in zoning permits inside today&rsquo;s MIN boundary, located in the City&rsquo;s
            neighborhood map (OpenDataPhilly, 159 neighborhoods). Four years before MIN ({HOODS.periods.before}) against
            four years under it ({HOODS.periods.under}). Every neighborhood with a project in either period is listed.
            These are plain counts, without ranges; District 3 carries the formal test. Comparable areas fell{" "}
            {Math.abs(Math.round(HOODS.comparison.homesChg))}% in homes over the same periods.
          </p>
          <DataTable
            headers={["Neighborhood", "Projects 2016–20", "Projects 2022–26", "Homes 2016–20", "Homes 2022–26", "ZIP used for rent"]}
            rows={HOODS.rows.map((r) => [r.name, String(r.projectsBefore), String(r.projectsUnder), fmt(r.homesBefore), fmt(r.homesUnder), r.zip ?? "—"])}
          />

          <h3 id="rent-gap" className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Rent gap by neighborhood: method and sources
          </h3>
          <p className="text-gray-700 text-sm mb-3">
            The gap is what a new 2-bedroom would rent for at market, minus the rent MIN allows, per month. Each step:
          </p>
          <ol className="list-decimal pl-5 text-gray-700 text-sm space-y-2 mb-3">
            <li>
              <strong>Area rent.</strong> Zillow Observed Rent Index (ZORI), all homes plus multifamily, smoothed, by
              ZIP, {HOODS.method.zoriMonth}. A neighborhood takes the ZIP covering most of its area inside MIN (share
              shown below).
            </li>
            <li>
              <strong>New-building rent.</strong> Area rent × {HOODS.method.factor2br} for a 2-bedroom. The factor comes
              from Build Philly Now&rsquo;s pro forma: it converts the all-unit index to a 1,000 sq ft 2-bedroom in a
              new building, including a 15% premium for new construction and rent growth to the year the building
              would open. The model&rsquo;s assumptions are listed with the calculator; its code is not public.
            </li>
            <li>
              <strong>MIN rent.</strong> ${fmt(HOODS.method.cityGross40_2br)} a month, the City&rsquo;s gross rent limit
              for a 2-bedroom at 40% of area median income (2026 Mixed Income Housing Compliance Overview, June 3, 2026,
              Table 1), less a {Math.round(HOODS.method.utilityAllowance * 100)}% utility allowance (our assumption): $
              {fmt(HOODS.afford2)}.
            </li>
            <li>
              <strong>Gap</strong> = new-building rent − MIN rent. Times 12 for a year.
            </li>
          </ol>
          <RentRungsChart />
          <DataTable
            headers={["Neighborhood", "ZIP (share of its MIN area)", "Zillow index", `× ${HOODS.method.factor2br}`, `− $${fmt(HOODS.afford2)}`, "Gap a month", "Gap a year"]}
            rows={HOODS.rows.filter((r) => r.zip).map((r) => [
              r.name, `${r.zip} (${Math.round((r.zipShare ?? 0) * 100)}%)`, `$${fmt(r.zori!)}`, `$${fmt(r.rent2!)}`,
              `$${fmt(HOODS.afford2)}`, `$${fmt(r.gap2!)}`, `$${fmt(r.gap2! * 12)}`,
            ])}
          />
          <p className="text-sm text-gray-600 mt-3 mb-2">
            Zillow&rsquo;s index covers every rental, old and new, and Zillow does not split it by bedroom, so the
            factor carries the most weight. A different factor would move every gap up or down together without
            changing their order.
          </p>

          <h3 id="conversions" className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Conversions of existing buildings
          </h3>
          <p className="text-gray-700 text-sm mb-3">
            The main count covers new buildings. Conversions of existing buildings to homes need only a change-of-use
            zoning permit, and the City&rsquo;s records rarely say how many homes one adds: its current permit system
            records the use (&ldquo;Multi-Family&rdquo;) without a count. We read all {CONV.read} change-of-use
            permits in MIN and comparable areas that might have added 10 or more homes, with every other permit and
            rental license on the parcel, and counted the homes each added.
          </p>
          <DataTable
            headers={["", "Added 10+ homes", "Homes added", "Added fewer", "Cannot tell from City records"]}
            rows={([["Inside MIN, 2016–20", CONV.table.MIN_before], ["Inside MIN, 2022–26", CONV.table.MIN_under], ["Comparable areas, 2016–20", CONV.table.comparable_before], ["Comparable areas, 2022–26", CONV.table.comparable_under]] as const).map(([n, x]) => [
              n, String(x.big), fmt(x.bigHomes), String(x.small), String(x.unknown),
            ])}
          />
          <p className="text-sm text-gray-600 mt-3 mb-2">
            No conversion of 10 or more homes inside MIN under its rules is confirmed. The {CONV.minUnderUnknown.length}{" "}
            under MIN that City records cannot size: {CONV.minUnderUnknown.map((u) => `${u.address} (${u.permit})`).join("; ")}.
            Some are use permits on new buildings already counted. Every read, with the evidence for it, is in{" "}
            <a href="/data/conversions_hand_read.csv" className="text-bpn-green-dark underline">conversions_hand_read.csv</a>.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Limitations
          </h3>
          <ul className="list-disc pl-5 text-gray-700 text-sm space-y-2">
            <li>
              <strong>This is a comparison, not an experiment.</strong> MIN areas and
              comparable areas differ in ways that sale prices do not capture. The
              boundary results above suggest that neighborhoods next to MIN had a
              slump of their own.
            </li>
            <li>
              <strong>Trends before MIN were not parallel.</strong> From 2016&ndash;18 to
              2018&ndash;20, projects in zoning permits rose {Z.placebo2018.insideProjects}% inside
              MIN and changed {sg(Z.placebo2018.controlProjects)}% in comparable areas (homes:{" "}
              {sg(Z.placebo2018.insideHomes)}% and {sg(Z.placebo2018.controlHomes)}%). Construction starts
              show the same pattern ({E.placebo2018.insideProjects}% and {E.placebo2018.controlProjects}%).
              Some of the decline under MIN may be a return from that boom.
            </li>
            <li>
              <strong>Small numbers.</strong> {Z.main.nInsidePost} projects of 10+ homes have
              received zoning permits inside MIN since July 2022, and about{" "}
              {Math.round(E.main.projects.insidePost * 4)} have started construction. A few
              projects either way move every figure, which is why ranges are shown.
            </li>
            <li>
              <strong>Which permits count.</strong> Zoning permits for new buildings and
              additions, with permits for antennas, canopies, awnings and similar work left
              out. Where a permit states no unit count, the count comes from Build Philly Now&rsquo;s project
              record for the parcel, unless the parcel&rsquo;s own new-construction building permit is plainly not
              housing (3300 Chestnut St, a Penn performing arts center). Repeat permits on a parcel within three years, and extensions,
              renewals and reinstatements of an earlier approval, count as one project. A
              new application for a site whose earlier approval lapsed counts as a new
              project, because MIN&rsquo;s effective-date clause exempts only a
              &ldquo;valid zoning permit application&rdquo; filed before July 18, 2022
              (Bill No. 210633-A, Section 2).
            </li>
            <li>
              <strong>Permit date, not application date.</strong> MIN applies by the date
              a zoning application was filed. The data give the date the permit was
              issued, weeks to months later. Permit numbers are assigned in order when an
              application is filed (ZP-2022-008600 was filed about July 18, 2022), so the
              results table also shows the gap counting only applications filed under MIN.
              Numbers from ZP-2022-008000 to -008999 are too close to the date to place.
              2520 N Front St, ZP-2022-009125, was filed after the date and provided MIN
              units.
            </li>
            <li>
              <strong>Unit counts in zoning permits.</strong> Permits from before March
              2020 usually state the number of homes; the City&rsquo;s current system
              seldom does, so later counts come mostly from Build Philly Now&rsquo;s
              project records. The same rule applies inside and outside MIN. Zoning
              permits with no unit count either way are left out.
            </li>
            <li>
              <strong>Renovations.</strong> A renovation of an existing apartment
              building is counted as a project with that building&rsquo;s homes, though
              it adds none. The records do not separate these from conversions of
              other buildings into housing.
            </li>
            <li>
              <strong>Repeat records.</strong> Merging repeat records for one
              development depends on a rule, here three years on the same parcel or
              address. The results table shows the gap under other rules.
            </li>
            <li>
              <strong>University City.</strong> University City is drawn with the
              University City District&rsquo;s boundary. The MIN blocks of District 3
              outside it, such as Mantua and Belmont, are reported separately.
            </li>
            <li>
              <strong>Unit counts.</strong> About one in five housing projects has no
              unit count and cannot be classified as 10+ homes. Projects still at the
              zoning stage are the most likely to be missing.
            </li>
            <li>
              <strong>The abatement rush.</strong> The deadlines for the 10-year tax
              abatement pulled projects into 2020 to 2022 across the city, and more so
              inside MIN. The baseline here excludes those years; including them would
              widen the gap by about two points.
            </li>
            <li>
              <strong>Districts 4 and 8.</strong> Under the current council map, about
              1,340 of the overlay&rsquo;s roughly 38,500 parcels sit in District 4 and
              about 260 in District 8 (Build Philly Now parcel data, October 2026).
              They are counted as inside MIN.
            </li>
            <li>
              <strong>Retired parcel accounts (corrected December 15, 2026).</strong>{" "}
              Projects are located through the parcel account on their permits. When
              lots are merged, the City retires the old accounts, and the November 2026
              version of this analysis dropped 266 records that named a retired account.
              They are now located through the City&rsquo;s address service (AIS), which
              gives each address&rsquo;s current account. The overlay-wide gap in construction
              starts fell from 14 points to {E.main.projects.gap}, and the District 3 gap
              from 25 to {E.district3.projects.gap}. The same day, the main measure moved
              from construction starts to zoning permits, because MIN applies at the zoning
              stage.
            </li>
            <li>
              <strong>Earlier estimates withdrawn.</strong> Earlier versions of this
              site estimated that MIN deterred about 450 new-construction homes, or
              1,000 to 1,400 counting conversions, and an estimate of lost Housing
              Trust Fund revenue built on those. The code behind them was not
              preserved and they could not be reproduced as stable results.
            </li>
          </ul>

          <h3 id="kpi" className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3 scroll-mt-24">
            Projects zoned under MIN
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            Every project of 10 or more homes inside MIN with a zoning permit issued since July 18, 2022 and an
            application filed under MIN&rsquo;s rules, or too close to the date to place. {Z.kpi.private} are
            privately financed and filed after the date, with {Z.kpi.privateHomes.toLocaleString()} homes. Financing
            is judged from the owner of record and PHFA&rsquo;s 9% tax-credit lists; HUD&rsquo;s list of 4%
            bond-financed projects has not yet been checked. Homes are from the permit or Build Philly Now&rsquo;s
            project records.
          </p>
          <DataTable
            headers={["Address", "Zoning permit", "Issued", "Homes", "District", "Filed", "Financing"]}
            rows={Z.kpi.projects.map((p) => [
              p.address, p.permit, p.issued, String(p.homes), String(p.district),
              p.filed === "after" ? "After July 18, 2022" : "Within days of July 18, 2022",
              p.financing === "private" ? "Private" : p.financing,
            ])}
          />

          <h3 id="calculator" className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3 scroll-mt-24">
            The rent calculator&rsquo;s assumptions
          </h3>
          <p className="text-gray-700 mb-3">
            The self-finance zone in the rent calculator comes from Build Philly Now&rsquo;s pro forma for one typical new
            building. The model&rsquo;s code is not public; its inputs and results are. The rent a new building needs, per
            market-rate unit, with no affordable units:
          </p>
          <DataTable
            headers={["Unit size", "Land at $50 a sq ft", "Land at $150 a sq ft", "MIN rent cap (40% of area median income, less utilities)"]}
            rows={(["studio", "one_br", "two_br"] as const).map((t) => [
              { studio: "Studio", one_br: "1-bedroom", two_br: "2-bedroom" }[t],
              `$${calc.breakEven[t].low.toLocaleString()}`,
              `$${calc.breakEven[t].high.toLocaleString()}`,
              `$${Math.round(calc.cityGross40[t] * (1 - calc.utilityAllowance)).toLocaleString()}`,
            ])}
          />
          <div className="mt-4" />
          <DataTable headers={["Assumption", "Value"]} rows={calc.assumptions.map(([k, v]) => [k, v])} />
          <p className="text-sm text-gray-600 mt-3 mb-3">
            Neighborhood rents are Zillow&rsquo;s {calc.zoriMonth} rent index by ZIP, multiplied by{" "}
            {calc.newBuildingFactor.studio}, {calc.newBuildingFactor.one_br} and {calc.newBuildingFactor.two_br} for a new
            studio, 1-bedroom and 2-bedroom. All inputs are in analysis/data/calculator_inputs.json in the code repository.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Transit Zones
          </h3>
          <p className="text-gray-700 mb-3">
            Earlier versions of this site estimated how many homes MIN would cost the
            Transit-Oriented Communities (/TOC) overlay, including a 1,364-unit loss
            from a statutory block on the transit floor-area bonus. We have withdrawn
            that estimate. &sect;14-513(5)(a)(.2) does leave MIN lots out of the 30%
            floor-area increase, but Table 14-533-4 gives those lots higher limits
            (for CMX-3 inside /TOC, 800% of lot area against 650%), available to
            projects subject to the 20% requirement. The site now makes no unit
            estimate specific to transit zones.
          </p>
        </div>
      </PageSection>

      {/* Data Sources */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Data Sources
          </h2>

          <div className="space-y-3">
            {[
              {
                name: "L&I Building Permits",
                source: "City of Philadelphia CARTO (permits table)",
                url: "https://phl.carto.com",
              },
              {
                name: "OPA Property Data",
                source: "City of Philadelphia CARTO (opa_properties_public table)",
                url: "https://phl.carto.com",
              },
              {
                name: "Zoning Overlays Shapefile",
                source: "Philadelphia City Planning Commission via OpenDataPhilly",
                url: "https://opendataphilly.org",
              },
              {
                name: "Council District Boundaries",
                source: "City of Philadelphia ArcGIS (2024 redistricting boundaries)",
                url: "https://services.arcgis.com/fLeGjb7u4uXqeF9q/arcgis/rest/services/Council_Districts_2024",
              },
              {
                name: "Affordable Housing Inventory",
                source: "City of Philadelphia (Affordable_Housing.csv)",
                url: "https://opendataphilly.org",
              },
              {
                name: "Mixed Income Housing Programs Reports",
                source: "City of Philadelphia Department of Planning and Development (2019–2025)",
                url: "https://www.phila.gov/documents/mixed-income-housing-program-report/",
              },
              {
                name: "Portland IZ Program Data",
                source: "Sightline Institute; City of Portland PHB",
                url: "https://www.sightline.org/2025/11/25/portlands-inclusionary-zoning-program-is-finally-performing-new-data-suggests/",
              },
              {
                name: "Oregon SB 1521",
                source: "Oregon Legislative Assembly (2026)",
                url: "https://www.sightline.org/2026/03/05/oregons-new-path-to-inclusionary-housing-fully-funded-and-flexible/",
              },
            ].map((source) => (
              <div key={source.name} className="flex items-start justify-between gap-4 bg-bpn-card rounded-lg p-3">
                <div>
                  <div className="text-sm font-semibold text-gray-800">{source.name}</div>
                  <div className="text-xs text-gray-600">{source.source}</div>
                </div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs text-bpn-green-dark underline"
                >
                  Source →
                </a>
              </div>
            ))}
          </div>
        </div>
      </PageSection>

      {/* Contact */}
      <PageSection background="cream">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Questions or Feedback
          </h2>
          <p className="text-gray-700 mb-4">
            This analysis was prepared by Build Philly Now from public City records. The code is public on{" "}
            <a href="https://github.com/BuildPhillyNow/min-analysis" className="text-bpn-green underline">GitHub</a>.
            One input is not public: Build Philly Now&rsquo;s zoning capacity data, used in the site-by-site model.
          </p>
          <p className="text-gray-700">
            Contact:{" "}
            <a href="mailto:jon@buildphillynow.org" className="text-bpn-green-dark underline font-medium">
              jon@buildphillynow.org
            </a>
          </p>
          <p className="text-gray-700 mt-2">
            Explore the data:{" "}
            <a href="https://map.buildphillynow.org" className="text-bpn-green-dark underline font-medium">
              map.buildphillynow.org
            </a>
          </p>
        </div>
      </PageSection>
    </>
  );
}
