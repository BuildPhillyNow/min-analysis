"use client";

import { PageSection } from "@/components/layout/PageSection";
import { DataTable } from "@/components/ui/DataTable";
import { UNIT_LOSS, MIN_PIPELINE } from "@/data/min-stats";
import { MIHB_CUMULATIVE, CUMULATIVE_COMPARISON } from "@/data/mihb-stats";
import { E, drop, sg, r100, spansZero, gapText } from "@/data/evidence";
import calc from "@/data/generated/min-calculator.json";

const fmt = (n: number) => n.toLocaleString();
const pts = (n: number) => `${sg(n)} ${Math.abs(n) === 1 ? "point" : "points"}`;
const near = (area: string, label: string) =>
  E.boundaryTable.find((r) => r.area === area && r.label === label)!;
const D3_2500 = near("District 3", "Within 2,500 ft").projects;
const D7_2500 = near("District 7", "Within 2,500 ft").projects;
const ALL_2500 = near("All of MIN", "Within 2,500 ft").projects;
const Z = E.zoning;
const ZS = Z.yearlyShare;
const zShare = (label: string) => ZS.find((y) => y.label === label)!;
const zBefore = ZS.filter((y) => ["2017–18", "2018–19", "2019–20", "2020–21", "2021–22"].includes(y.label));
const zBeforeLow = Math.min(...zBefore.map((y) => y.share));
const zBeforeHigh = Math.max(...zBefore.map((y) => y.share));
const zLatest = zShare("2025–26");
const zRow = (name: string, x: typeof Z.main, vs: string, wide = false) => [
  name, fmt(Math.round(x.units.insideBase)), fmt(Math.round(x.units.insidePost)), `−${drop(x.units.insideChg)}`,
  `−${drop(x.units.controlChg)} (${vs})`,
  wide ? pts(x.units.gap) : gapText(x.units),
  wide ? pts(x.projects.gap) : gapText(x.projects),
];

const usd = (n: number) => `$${Math.round(n).toLocaleString()}`;
const SET_ASIDE = 0.2;
const UNIT_SIZES = [
  { id: "studio", label: "Studio" },
  { id: "one_br", label: "1-bedroom" },
  { id: "two_br", label: "2-bedroom" },
] as const;
// Rent a new building must reach for the mandate to pay for itself, and what it would take to fund instead.
const RENT_ROWS = UNIT_SIZES.map(({ id, label }) => {
  const rents = Object.values(calc.newBuildingRent[id]);
  const avgNew = Math.round(rents.reduce((sum, v) => sum + v, 0) / rents.length);
  const aff = Math.round(calc.cityGross40[id] * (1 - calc.utilityAllowance));
  const need = (be: number) => (be - SET_ASIDE * aff) / (1 - SET_ASIDE);
  const needLow = need(calc.breakEven[id].low);
  const needHigh = need(calc.breakEven[id].high);
  const clear = rents.filter((r) => r >= needLow).length;
  return { label, avgNew, aff, needLow, needHigh, clear, total: rents.length, subsidy: Math.max(avgNew - aff, 0) };
});
const TWO_BR = RENT_ROWS[2];

export default function MemoPage() {
  return (
    <>
      {/* Memo Header */}
      <div className="border-b-[3px] border-bpn-ink">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-6">
            <img src="/images/bpn-logo-green.svg" alt="Build Philly Now" className="h-[34px] w-auto" />
            <span className="sr-only">
              Build Philly Now
            </span>
          </div>
          <div className="text-sm text-gray-500 uppercase tracking-widest mb-4">
            Memorandum
          </div>
          <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm text-gray-700 mb-6">
            <span className="font-bold">TO:</span>
            <span>Members of Philadelphia City Council</span>
            <span className="font-bold">FROM:</span>
            <span>Jon Geeting, Build Philly Now</span>
            <span className="font-bold">DATE:</span>
            <span>March 2026, revised December 2026</span>
            <span className="font-bold">RE:</span>
            <span>
              The Mixed Income Neighborhoods Overlay: Housing Proposals, Affordable
              Units and Recommendations for Reform
            </span>
          </div>
          <div className="flex flex-wrap gap-3 print:hidden">
            <a
              href="/BPN_MIN_Memo.pdf"
              download
              className="inline-block px-4 py-2 bg-bpn-green text-white rounded text-sm font-medium hover:bg-bpn-green-dark transition-colors"
            >
              Download Memo (PDF) →
            </a>
            <a
              href="/data/"
              className="inline-block px-4 py-2 border border-bpn-green text-bpn-green rounded text-sm font-medium hover:bg-bpn-cream transition-colors"
            >
              Full Data Package →
            </a>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <PageSection>
        <div className="max-w-4xl mx-auto prose-sm">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Executive Summary
          </h2>
          <p className="text-gray-700 mb-3">
            Philadelphia&rsquo;s Mixed Income Neighborhoods (MIN) overlay requires 20%
            of the homes in residential developments of 10 or more units to be affordable,
            rented to households earning up to 40% of area median income (AMI), or sold to
            households up to 60%, with no money from the ordinance, in portions of Council
            Districts 3 and 7. It took effect July 18, 2022. Under the current council
            district map, about 1,340 of the overlay&rsquo;s roughly 38,500 parcels sit in
            District 4 and about 260 in District 8.
          </p>
          <p className="text-gray-700 mb-3">
            MIN has delivered {UNIT_LOSS.affordableUnitsProduced} affordable units in four
            years, all in District 7, and its payment option has raised nothing. This memo
            asks whether it is also holding back private development. MIN applies only to
            zoning applications filed on or after July 18, 2022, so the memo counts housing
            projects of 10 or more homes when they receive their zoning permit, inside the
            overlay and in comparable parts of the city, before and after MIN took effect.
          </p>
          <p className="text-gray-700 mb-3">
            Homes in zoning permits fell {drop(Z.main.units.insideChg)} inside MIN and{" "}
            {drop(Z.main.units.controlChg)} in comparable areas, a gap of {gapText(Z.main.units)}.
            Since July 2022, only {Z.kpi.private} privately financed projects of 10 or more homes
            filed under MIN&rsquo;s rules have received zoning permits inside it. The drop is
            concentrated in West Philadelphia&rsquo;s part of MIN, where the number of projects fell
            {drop(Z.district3.projects.insideChg)} against {drop(Z.district3.projects.controlChg)} (a gap
            of {gapText(Z.district3.projects)}), and above all in University City, where homes in zoning
            permits fell {drop(Z.ucVsCore.units.insideChg)} against {drop(Z.ucVsCore.units.controlChg)}{" "}
            in the Center City core. In District 7 the change matches comparable areas. MIN
            neighborhoods were booming before the overlay, and the counts are small, so the
            evidence does not prove MIN caused the overlay-wide decline. It does show that
            MIN has produced almost nothing, and that private building fell most where a
            mandate would bite. The City should fund the mandate or repeal it.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
            <div className="bg-bpn-card border-l-4 border-min-red rounded-r-md p-3 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">
                −{drop(Z.main.units.insideChg)}
              </div>
              <div className="text-xs text-gray-600">homes in zoning permits inside MIN, against 2016&ndash;2020</div>
            </div>
            <div className="bg-bpn-card border-l-4 border-bpn-green rounded-r-md p-3 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl">
                −{drop(Z.main.units.controlChg)}
              </div>
              <div className="text-xs text-gray-600">the same measure in comparable areas outside MIN</div>
            </div>
            <div className="bg-bpn-card border-l-4 border-min-red rounded-r-md p-3 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">
                −{drop(Z.ucVsCore.units.insideChg)}
              </div>
              <div className="text-xs text-gray-600">University City; −{drop(Z.ucVsCore.units.controlChg)} in the Center City core</div>
            </div>
            <div className="bg-bpn-card border-l-4 border-bpn-green rounded-r-md p-3 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl">
                {UNIT_LOSS.affordableUnitsProduced}
              </div>
              <div className="text-xs text-gray-600">affordable units delivered in four years</div>
            </div>
          </div>

          <p className="text-gray-700">
            Near transit, the larger buildings the zoning code allows inside MIN come
            only with the 20% requirement, so transit-oriented zoning adds homes there
            only where a project can carry the mandate. Meanwhile, the city&rsquo;s voluntary Mixed Income Housing Bonus
            (MIHB), which trades extra floor area for affordable units or a payment, has
            produced {MIHB_CUMULATIVE.totalAffordableCreated} affordable units and{" "}
            {MIHB_CUMULATIVE.contributionsLabel} for the Housing Trust Fund. Portland,
            Oregon, has offset the cost of its inclusionary program with tax exemptions
            since 2024, and in March 2026 Oregon barred the other cities and counties in
            the Portland region from enforcing such rules without offsetting their cost,
            starting in 2028.
          </p>
        </div>
      </PageSection>

      {/* Section 1: Zoning permits */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            1. Fewer Homes Proposed Inside MIN, Mostly in West Philadelphia
          </h2>
          <DataTable
            caption="Housing projects of 10+ homes, by zoning permit date. Before = July 2016 to July 2020; under MIN = July 2022 to July 2026."
            headers={["", "Before, per year", "Under MIN, per year", "Change"]}
            rows={[
              ["Projects inside MIN", String(Z.main.projects.insideBase), String(Z.main.projects.insidePost), `−${drop(Z.main.projects.insideChg)}`],
              ["Projects in comparable areas", String(Z.main.projects.controlBase), String(Z.main.projects.controlPost), `−${drop(Z.main.projects.controlChg)}`],
              ["Homes inside MIN", fmt(Math.round(Z.main.units.insideBase)), fmt(Math.round(Z.main.units.insidePost)), `−${drop(Z.main.units.insideChg)}`],
              ["Homes in comparable areas", fmt(Math.round(Z.main.units.controlBase)), fmt(Math.round(Z.main.units.controlPost)), `−${drop(Z.main.units.controlChg)}`],
            ]}
          />
          <p className="text-sm text-gray-600 mt-3">
            MIN applies to zoning applications filed on or after July 18, 2022; a building
            permit issued since then can belong to a project zoned under the old rules, so
            projects are counted by zoning permit date. The count covers zoning permits for
            new buildings and additions; repeat permits on a parcel within three years, and
            extensions of an earlier approval, count as one project; permits for antennas,
            canopies and similar work are left out. Comparable areas are census tracts outside MIN whose home sale
            prices before 2020 fall in the same range as the tracts inside it. The baseline
            ends in July 2020 because the two years after it were distorted by the deadlines
            for the 10-year tax abatement, which pulled projects forward across the city.
          </p>
          <p className="text-sm text-gray-600 mt-3">
            The gap is {gapText(Z.main.units)} in homes and {gapText(Z.main.projects)} in
            projects. In {Math.round(Z.main.units.sharePositive * 100)}% of resampled
            estimates the gap in homes is above zero, but its 95% range includes zero.
            Leaving out the first six months under MIN, when most permits had been applied
            for under the old rules, gives {gapText(Z.excludeFirstSixMonths.units)} in homes.
            Against all areas outside MIN it is {gapText(Z.allOutside.units)}. Using only the
            City&rsquo;s current permit system, with 2020&ndash;22 as the before period, it is{" "}
            {gapText(Z.since2020.units)}. Counting only applications filed under MIN, as
            dated by their permit numbers, it is {gapText(Z.filedOnly.units)} in homes and{" "}
            {gapText(Z.filedOnly.projects)} in projects: {Z.filedBefore.inside} of the{" "}
            {Z.filedBefore.insidePost} projects inside MIN with permits issued under MIN were filed
            before it took effect, against {Z.filedBefore.control} of {Z.filedBefore.controlPost} in
            comparable areas.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-black mt-8 mb-3">
            Where the drop is
          </h3>
          <DataTable
            caption="Homes a year in zoning permits for projects of 10+ homes"
            headers={["Part of MIN", "Before", "Under MIN", "Change", "Comparison", "Gap in homes (95% range)", "Gap in projects"]}
            rows={[
              zRow("All of MIN", Z.main, "comparable areas"),
              zRow("District 3 (West Philadelphia)", Z.district3, "comparable areas"),
              zRow("University City", Z.ucVsCore, "Center City core"),
              zRow("District 7 (Kensington to Frankford)", Z.district7, "comparable areas", true),
            ]}
          />
          <p className="text-sm text-gray-600 mt-3">
            University City is the part of MIN inside the University City District&rsquo;s
            boundary, part of District 3. District 7 had few large projects before 2020, so
            its range is too wide to report; its change matches the comparable areas.
          </p>

          <p className="text-gray-700 mt-6 mb-3">
            <strong>Construction starts tell a weaker version of the same story.</strong>{" "}
            Counted by building permit date, which includes projects zoned before MIN,
            starts fell {drop(E.main.projects.insideChg)} inside MIN and{" "}
            {drop(E.main.projects.controlChg)} in comparable areas, a gap of{" "}
            {gapText(E.main.projects)} in projects and {gapText(E.main.units)} in homes.
          </p>
          <p className="text-gray-700 mb-3">
            <strong>Sites.</strong> Among {fmt(E.parcelOdds.sites)} privately owned parcels
            already zoned for 10 or more homes, a site inside MIN became about half as likely
            to get a project as a site in a tract with similar prices outside it (odds ratio{" "}
            {E.parcelOdds.matched.or}, 95% range {E.parcelOdds.matched.low} to{" "}
            {E.parcelOdds.matched.high}).
          </p>
          <p className="text-sm text-gray-600 mt-3">
            Because the overlay-wide ranges include zero, this memo does not estimate a
            number of homes lost.
          </p>
        </div>
      </PageSection>

      {/* Section 2: University City */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            2. University City Stopped Tracking Center City
          </h2>
          <p className="text-gray-700 mb-4">
            University City is the one place outside Center City where high-rise
            housing has been built in volume. Here it means the part of the overlay
            inside the University City District&rsquo;s boundary, from the Schuylkill
            River west to 50th Street. In the four years before the abatement rush,{" "}
            {E.ucSize.uc.before.projects} projects of 10 or more homes started there,
            with {fmt(E.ucSize.uc.before.homes)} homes. In four years under MIN,{" "}
            {E.ucSize.uc.underMin.projects} have, with {fmt(E.ucSize.uc.underMin.homes)}{" "}
            homes. The Center City core kept most of its pace. At the zoning stage the drop
            is larger: homes in zoning permits fell {drop(Z.ucVsCore.units.insideChg)} in
            University City and {drop(Z.ucVsCore.units.controlChg)} in the Center City core,
            a gap of {gapText(Z.ucVsCore.units)}.
          </p>
          <DataTable
            caption="Housing projects of 10+ homes started, July 2016–July 2020 against July 2022–July 2026"
            headers={["", "Projects 2016–20", "Projects 2022–26", "Homes 2016–20", "Homes 2022–26", "100+ home projects 2016–20", "100+ home projects 2022–26"]}
            rows={(
            [["University City (MIN)", E.ucSize.uc], ["Center City core (no MIN)", E.ucSize.core], ["Greater Center City (no MIN)", E.ucSize.greater]] as const
          ).map(([name, x]) => [
            name, String(x.before.projects), String(x.underMin.projects), x.before.homes.toLocaleString(),
            x.underMin.homes.toLocaleString(), String(x.before.big), String(x.underMin.big),
          ])}
            highlightRow={0}
          />
          <p className="text-sm text-gray-600 mt-3">
            The largest University City project started before MIN had{" "}
            {E.ucSize.uc.before.largest} homes; the largest started under it has{" "}
            {E.ucSize.uc.underMin.largest}. Of the earlier projects,{" "}
            {E.ucSize.ucBeforeEastOf40th} were east of 40th Street, beside the universities and hospitals.
            Of the projects started under MIN,{" "}
            {E.ucSize.ucUnderMinEastOf40th === 0 ? "none is" : `${E.ucSize.ucUnderMinEastOf40th} are`}.
          </p>
          <p className="text-sm text-gray-600 mt-3">
            Project starts fell {drop(E.ucVsCore.projects.insideChg)} in University City,{" "}
            {drop(E.ucVsCore.projects.controlChg)} in the Center City core and{" "}
            {drop(E.ucVsGreater.projects.controlChg)} in greater Center City. The gap is{" "}
            {E.ucVsCore.projects.gap} points against the core (95% range{" "}
            {sg(E.ucVsCore.projects.gapLow)} to {E.ucVsCore.projects.gapHigh}) and{" "}
            {E.ucVsGreater.projects.gap} against greater Center City (
            {sg(E.ucVsGreater.projects.gapLow)} to {E.ucVsGreater.projects.gapHigh}
            {spansZero(E.ucVsGreater.projects) ? ", a range that includes zero" : ""}). Counted
            in homes, the gaps are {E.ucVsCore.units.gap} points against the core (
            {sg(E.ucVsCore.units.gapLow)} to {E.ucVsCore.units.gapHigh}) and{" "}
            {E.ucVsGreater.units.gap} against greater Center City ({sg(E.ucVsGreater.units.gapLow)}{" "}
            to {E.ucVsGreater.units.gapHigh}). Had homes
            started in University City at greater Center City&rsquo;s pace, about{" "}
            {r100(E.ucVsGreater.units.shortfall)} more would have started there in four
            years (range {r100(E.ucVsGreater.units.shortfallLow)} to{" "}
            {r100(E.ucVsGreater.units.shortfallHigh)}). The counts are small. Other
            explanations, such as the wave of laboratory construction in University City
            after 2021, have not been tested here.
          </p>
        </div>
      </PageSection>

      {/* Section 3: Limits */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            3. What the Evidence Cannot Show
          </h2>
          <p className="text-gray-700 mb-4">
            These comparisons cannot prove MIN caused the overlay-wide decline. Interest
            rates, construction costs and the end of the full tax abatement hit the whole
            city. Four findings limit what can be claimed.
          </p>
          <p className="text-gray-700 mb-3">
            <strong>MIN areas had a boom of their own just before MIN.</strong> From
            2016&ndash;18 to 2018&ndash;20, projects in zoning permits rose{" "}
            {Z.placebo2018.insideProjects}% inside MIN&rsquo;s boundaries and fell{" "}
            {Math.abs(Z.placebo2018.controlProjects)}% in comparable areas; homes rose{" "}
            {Z.placebo2018.insideHomes}% and {Z.placebo2018.controlHomes}%. Some of the
            decline since 2022 may be that boom ending. MIN areas&rsquo; share of the large-project
            zoning permits in MIN and comparable areas was {zBeforeLow}% to {zBeforeHigh}%
            from 2017 to 2022. Under MIN it was {zShare("2022–23").share}% in the first year,
            when many permits had been applied for under the old rules, then{" "}
            {zShare("2023–24").share}% and {zShare("2024–25").share}%, and {zLatest.share}% in the
            year to July 2026, with only {zLatest.inside} projects. The share has fallen, not
            recovered.
          </p>
          <p className="text-gray-700 mb-3">
            <strong>Near the MIN line the result depends on the district and on how wide a
            strip is compared.</strong> This test uses construction starts. In District 7 there is no gap at any distance:
            project starts fell {drop(D7_2500.insideChg)} inside MIN and{" "}
            {drop(D7_2500.controlChg)} in the strip within 2,500 feet outside it, so the
            slump there looks neighborhood-wide, not specific to MIN. In District 3 starts
            fell {drop(D3_2500.insideChg)} inside MIN and {drop(D3_2500.controlChg)} in the
            same-width strip outside it, a gap of {D3_2500.gap} points ({sg(D3_2500.gapLow)} to{" "}
            {D3_2500.gapHigh}), with a range that includes zero at every width. Overall,
            within 1,500 feet of the line the gap is {E.boundary1500.projects.gap} points
            ({drop(E.boundary1500.projects.insideChg)} inside, {drop(E.boundary1500.projects.controlChg)}{" "}
            outside), and it grows to {ALL_2500.gap} points at 2,500 feet, with ranges that
            include zero. A narrow strip next to MIN may be affected by MIN itself, if
            projects moved across the line, and the neighborhoods next to it, such as
            Fishtown, had their own slump.
          </p>
          <DataTable
            caption="Project starts of 10+ homes, 2016–2020 against July 2022–July 2026, inside MIN against the strip outside it (District 3 and 7 strips are measured from that district's part of the boundary)"
            headers={["", "Comparison", "Projects (inside, outside)", "Inside", "Outside", "Gap (95% range)"]}
            rows={E.boundaryTable.map((r) => [
              r.area, r.label, `${r.nInside}, ${r.nControl}`, `−${drop(r.projects.insideChg)}`, `−${drop(r.projects.controlChg)}`,
              gapText(r.projects),
            ])}
          />
          <p className="text-gray-700 mb-3 mt-3">
            A site-by-site model of {fmt(E.parcelOdds.sites)} parcels zoned for 10 or more
            homes finds a larger effect: against the city as a whole, a MIN site&rsquo;s odds
            of getting a project fell by more than half (odds ratio {E.parcelOdds.citywide.or},
            95% range {E.parcelOdds.citywide.low} to {E.parcelOdds.citywide.high}), but among
            sites within 1,500 feet of the line there is no difference ({E.parcelOdds.near1500.or},
            range {E.parcelOdds.near1500.low} to {E.parcelOdds.near1500.high}).
          </p>
          <p className="text-gray-700 mb-3">
            <strong>Projects that get zoning permits under MIN go on to building
            permits at the same rate as elsewhere.</strong>
          </p>
          <DataTable
            caption="Projects of 10+ homes that received a zoning permit after July 18, 2022: share with a building permit"
            headers={["", "Projects", "Within 12 months", "Within 18 months", "Within 24 months", "To date"]}
            rows={[
              ["Inside MIN", String(E.conversion.insideUnderMin.projects), `${E.conversion.insideUnderMin.m12}%`, `${E.conversion.insideUnderMin.m18}%`, `${E.conversion.insideUnderMin.m24}%`, `${E.conversion.insideUnderMin.ever}%`],
              ["Comparable areas", String(E.conversion.controlUnderMin.projects), `${E.conversion.controlUnderMin.m12}%`, `${E.conversion.controlUnderMin.m18}%`, `${E.conversion.controlUnderMin.m24}%`, `${E.conversion.controlUnderMin.ever}%`],
            ]}
          />
          <p className="text-sm text-gray-600 mt-3 mb-3">
            For zoning permits issued in 2020 to 2022, about{" "}
            {E.conversion.insideBefore.m24}% inside MIN and {E.conversion.controlBefore.m24}%
            in comparable areas reached a building permit within two years. Conversion
            has slowed everywhere, and about as much inside MIN as outside it.
          </p>
          <p className="text-gray-700 mb-3">
            <strong>Counted by construction start, new buildings alone show no gap.</strong>{" "}
            For construction starts that include new residential construction, the gap is{" "}
            {E.newResidential.projects.gap} points in projects (range{" "}
            {sg(E.newResidential.projects.gapLow)} to {E.newResidential.projects.gapHigh}).
          </p>
          <p className="text-sm text-gray-600 mt-4">
            Earlier versions of this memo estimated that MIN deterred about 450
            new-construction homes, or 1,000 to 1,400 homes counting conversions, and
            showed larger figures from a comparison within Districts 3 and 7. We have
            withdrawn those estimates. The code that produced them was not preserved,
            they could not be reproduced as stable results, and they relied on City
            unit counts that are incomplete before 2020.
          </p>
          <p className="text-sm text-gray-600 mt-3">
            The November 2026 version of this memo reported a gap of 14 points in project
            starts overall and 25 points in District 3. That analysis missed 266 permit
            records whose parcel accounts the City retired after lots were merged. With
            those projects restored (December 15, 2026), the gaps in starts are{" "}
            {E.main.projects.gap} and {E.district3.projects.gap} points. Since December 15,
            this memo counts projects by zoning permit date, because that is when MIN applies.
          </p>
        </div>
      </PageSection>

      {/* Section 4: MIHB Comparison */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            4. The Voluntary Bonus Outperformed the Mandate
          </h2>
          <DataTable
            headers={["Metric", "MIHB (Voluntary)", "MIN (Mandatory)"]}
            rows={[
              ["Affordable units built", fmt(CUMULATIVE_COMPARISON.mihb.affordableCreated), fmt(CUMULATIVE_COMPARISON.min.affordableDelivered)],
              ["In pipeline (approved)", fmt(CUMULATIVE_COMPARISON.mihb.affordableInPipeline), fmt(CUMULATIVE_COMPARISON.min.affordableInPipeline)],
              ["Revenue to city", CUMULATIVE_COMPARISON.mihb.revenueLabel, CUMULATIVE_COMPARISON.min.revenueLabel],
              ["How it works", "Extra floor area in exchange for affordable units or a payment", "20% affordable at 40% AMI, required"],
              ["Geography", "Citywide", "Parts of Districts 3 and 7; about 1,600 parcels now in Districts 4 and 8"],
            ]}
          />
          <p className="text-gray-700 mt-4">
            MIN lets a developer pay a fee for only the last 5 of its 20 points, and only
            with a Planning and Development waiver (&sect;14-533(3)(b)(.1)). The fee is
            $9 per square foot of the maximum floor area allowed in RM-2/3/4, RMX, IRMX
            and CMX-3/4/5 districts, and $10,900 per allowed unit in RM-1 and
            CMX-1/2/2.5. The first 15% requires on-site units with no buyout.
            The option has raised {CUMULATIVE_COMPARISON.min.revenueLabel}. The
            City&rsquo;s 2024 program report says no MIN project had been granted a
            waiver, and its 2025 report lists no MIN payment.
          </p>
        </div>
      </PageSection>

      {/* Section 5: Rents */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            5. How High Would Rents Have to Go?
          </h2>
          <p className="text-gray-700 mb-3">
            An unfunded mandate has no public money behind it: the market-rate units must
            carry the discount on the 20% set aside at 40% of area median income. A new
            building covers its costs only if its blended rent reaches what the building
            needs. Using the break-even rents from BPN&rsquo;s pro forma, the City&rsquo;s
            2026 rent limits and Zillow&rsquo;s {calc.zoriMonth} rent index for the eight
            ZIP codes that cover MIN, the market rents needed are well above what new
            buildings there would rent for.
          </p>
          <DataTable
            caption={`Rent for a new unit, by size: what MIN needs against the average in the eight MIN ZIP codes (${calc.zoriMonth})`}
            headers={["Unit", "Affordable rent at 40% AMI", "Market rent needed to self-finance", "Average new-building rent", "ZIP codes that clear it", "Cost to fund per affordable unit"]}
            rows={RENT_ROWS.map((r) => [
              r.label,
              `${usd(r.aff)} a month`,
              `${usd(r.needLow)} to ${usd(r.needHigh)}`,
              usd(r.avgNew),
              `${r.clear} of ${r.total}`,
              `${usd(r.subsidy)} a month (${usd(r.subsidy * 12)} a year)`,
            ])}
          />
          <p className="text-gray-700 mt-4">
            At MIN&rsquo;s settings no ZIP code clears the line for any unit size. Funding
            the affordable units instead would take roughly {usd(TWO_BR.subsidy)} a month
            ({usd(TWO_BR.subsidy * 12)} a year) for each affordable 2-bedroom, the gap
            between what a new one rents for and the affordable rent. The interactive
            calculator on the MIN analysis site shows the same figures for other unit
            sizes and depths of affordability.
          </p>
          <p className="text-sm text-gray-600 mt-3">
            This is a model estimate for one typical building, and it measures cost
            break-even, not the return a lender may require. Break-even rents are shown as
            a range across land costs; affordable rents are the City&rsquo;s 2026 gross
            limits less a 10% utility allowance.
          </p>
        </div>
      </PageSection>

      {/* Section 6: MIN Pipeline */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            6. MIN&rsquo;s Pipeline
          </h2>
          <DataTable
            headers={["Status", "Projects", "Total Units", "Affordable"]}
            rows={[
              ["Completed", String(MIN_PIPELINE.delivered.projects), fmt(MIN_PIPELINE.delivered.totalUnits), fmt(MIN_PIPELINE.delivered.affordableUnits)],
              ["Under construction", String(MIN_PIPELINE.underConstruction.projects), fmt(MIN_PIPELINE.underConstruction.totalUnits), fmt(MIN_PIPELINE.underConstruction.affordableUnits)],
              ["Zoning permit expired", String(MIN_PIPELINE.zoningOnly.expired.projects), fmt(MIN_PIPELINE.zoningOnly.expired.totalUnits), fmt(MIN_PIPELINE.zoningOnly.expired.affordableUnits)],
              ["Stalled", String(MIN_PIPELINE.zoningOnly.stalled.projects), fmt(MIN_PIPELINE.zoningOnly.stalled.totalUnits), fmt(MIN_PIPELINE.zoningOnly.stalled.affordableUnits)],
              ["Recent zoning permit", String(MIN_PIPELINE.zoningOnly.recent.projects), fmt(MIN_PIPELINE.zoningOnly.recent.totalUnits), fmt(MIN_PIPELINE.zoningOnly.recent.affordableUnits)],
            ]}
          />
          <p className="text-xs text-gray-500 mt-2">
            Projects subject to MIN&rsquo;s requirement, from Build Philly Now&rsquo;s review of City
            permits. &ldquo;Stalled&rdquo; means 18 months or more since the zoning permit with no
            building permit. None of the 19 projects is in the City&rsquo;s inventory of subsidized
            housing.
          </p>
        </div>
      </PageSection>

      {/* Section 7: TOC Impact */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            7. MIN and Transit-Oriented Zoning
          </h2>
          <p className="text-gray-700 mb-3">
            The Transit-Oriented Communities (/TOC) overlay, amended in June 2026, covers
            lots within a quarter mile of 13 Market-Frankford Line stations. It overlaps
            MIN in West Philadelphia and Kensington, and every /TOC lot in the 7th
            Council District is now inside MIN (&sect;14-533(1)(b)).
          </p>
          <p className="text-gray-700 mb-3">
            MIN does not take density away near transit. &sect;14-513(5)(a)(.2) leaves MIN
            lots out of the 30% floor-area increase that /TOC gives CMX-3, CMX-4 and CMX-5
            lots, but MIN&rsquo;s own table sets higher limits: 800% of lot area for
            CMX-3 inside /TOC, against 650% with the /TOC increase alone, 750% against
            650% for CMX-4, and 1,600% against 1,560% for CMX-5 (Table 14-533-4). Those
            limits apply to projects that are subject to the 20% requirement. The added
            homes near transit therefore depend on whether projects can carry the mandate
            without subsidy.
          </p>
          <p className="text-sm text-gray-600 mt-3">
            Earlier versions of this memo reported a 1,364-unit loss from a statutory block
            on the transit floor-area bonus, and a district table built on it. We have
            withdrawn those figures. They treated the exclusion in &sect;14-513(5)(a)(.2) as
            a net loss of floor area, which it is not, and added a deterrent rate taken
            from the within-district comparison. We have not published a replacement
            estimate for transit zones.
          </p>
        </div>
      </PageSection>

      {/* Section 8: Peer Cities */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            8. Other Cities Found a Better Way
          </h2>
          <p className="text-gray-700 mb-4">
            Portland began requiring affordable units in new buildings of 20 or more
            homes in 2017, with limited offsets. In 2024, Portland and Multnomah County
            changed the program so that property tax exemptions fully offset its cost;
            the Sightline Institute estimates the offset at about $220,000 per
            affordable home. In March 2026, Oregon enacted SB 1521, which bars the other
            cities and counties in the Portland region from enforcing inclusionary rules
            unless they offset the cost to developers, starting in 2028 for rentals.
            Florida has required full offsets since 2019. MIN, at 20% and 40% of area
            median income with no offset, would not meet either standard.
          </p>
        </div>
      </PageSection>

      {/* Section 9: Recommendations */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            9. Recommendations
          </h2>
          <div className="space-y-4">
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">1.</span>
              <div>
                <strong>Fund the gap.</strong> Pay the difference between market and
                affordable rents, about {usd(TWO_BR.subsidy)} a month for each affordable
                2-bedroom in this memo&rsquo;s model, from the Housing Trust Fund, tax
                exemptions or payments in lieu of taxes, as Portland now does with tax
                exemptions.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">2.</span>
              <div>
                <strong>Adjust rates and ratios.</strong> Align set-aside percentages
                and AMI targets with what the market can deliver given available
                funding. In central Portland, developers choose 10% at 60% AMI or 20% at 80% AMI.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">3.</span>
              <div>
                <strong>Broaden the fee-in-lieu waiver.</strong>{" "}
                MIN&rsquo;s buyout reaches only the last 5 of its 20 points and needs a
                discretionary waiver; it has raised {CUMULATIVE_COMPARISON.min.revenueLabel}{" "}
                since 2022. Widening it, or pairing the mandate with subsidy,
                would let projects that cannot carry 20% at 40% AMI contribute to the
                Housing Trust Fund instead of not building at all.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">4.</span>
              <div>
                <strong>Require calibration studies.</strong> Review the program every
                two years against construction costs and market rents.
              </div>
            </div>
          </div>
        </div>
      </PageSection>

      {/* Closing */}
      <PageSection background="cream">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-gray-700 text-lg">
            Mixed-income neighborhoods can remain the goal. What needs to change is
            asking private buildings to pay for them alone. Portland now pays for its
            program, and Oregon will require its neighbors to do the same.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <a href="/#q2" className="px-4 py-2 bg-bpn-green text-white rounded text-sm font-bold hover:bg-bpn-green-dark">
              The evidence →
            </a>
            <a href="/data/" className="px-4 py-2 bg-bpn-green text-white rounded text-sm font-medium hover:bg-bpn-green-dark">
              Data Download →
            </a>
            <a href="https://map.buildphillynow.org" className="px-4 py-2 border border-bpn-green text-bpn-green rounded text-sm font-medium hover:bg-bpn-cream">
              Explore the Map →
            </a>
          </div>
        </div>
      </PageSection>
    </>
  );
}
