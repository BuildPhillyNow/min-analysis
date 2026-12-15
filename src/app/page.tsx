"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ReportHeader } from "@/components/layout/ReportHeader";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { SubsidyDial } from "@/components/SubsidyDial";
import { RentGapChart } from "@/components/RentGapChart";
import { UniversityCityChart } from "@/components/UniversityCityChart";
import { ProductionDeclineChart } from "@/components/ProductionDeclineChart";
import { UNIT_LOSS, MIN_PIPELINE, INSIDE_MIN_BUILT } from "@/data/min-stats";
import { MIH_2025_REPORT, CUMULATIVE_COMPARISON } from "@/data/mihb-stats";
import calc from "@/data/generated/min-calculator.json";
import { MinMap } from "@/components/MinMap";
import { E, drop, sg, r100, spansZero, gapText } from "@/data/evidence";

const near = (area: string, label: string) =>
  E.boundaryTable.find((r) => r.area === area && r.label === label)!;
const D3_2500 = near("District 3", "Within 2,500 ft").projects;
const D7_2500 = near("District 7", "Within 2,500 ft").projects;
const ALL_2500 = near("All of MIN", "Within 2,500 ft").projects;
const D7_1500 = near("District 7", "Within 1,500 ft").projects;
const D3_5000 = near("District 3", "Within 5,000 ft").projects;

// Share of comparable starts that were inside MIN, by policy year (July to July)
const YS = E.yearlyShare;
const shareOf = (label: string) => YS.find((y) => y.label === label)!.share;
const early = YS.filter((y) => ["2012–13", "2013–14", "2014–15", "2015–16", "2016–17", "2017–18"].includes(y.label));
const earlyLow = Math.min(...early.map((y) => y.share));
const earlyHigh = Math.max(...early.map((y) => y.share));

const fmt = (n: number) => n.toLocaleString();
const usd = (n: number) => `$${Math.round(n).toLocaleString()}`;

// Q5 — Mayor Parker's H.O.M.E. Initiative (phila.gov, Mar 2025 / Mar 2026)
const HOME = { total: "$2 billion", homes: "30,000", newUnits: "13,500", bond: "$800 million" };

// Close — monthly subsidy for a new 2BR at MIN's 40% AMI, from the same numbers as the calculator
const newRents2br = Object.values(calc.newBuildingRent.two_br);
const avgNew2br = Math.round(newRents2br.reduce((sum, v) => sum + v, 0) / newRents2br.length);
const subsidy2br40 = Math.max(
  avgNew2br - Math.round(calc.cityGross40.two_br * (1 - calc.utilityAllowance)),
  0,
);

/** Report stat tile (buildphillynow.org .tile): card ground, colored left edge, big number. MIN's own results in brick. */
const HeroStat = ({ value, label, red = true }: { value: string; label: string; red?: boolean }) => (
  <div className={`bg-bpn-card border-l-4 rounded-r-md px-4 py-3.5 ${red ? "border-min-red" : "border-bpn-green"}`}>
    <span className={`block text-[30px] font-bold leading-tight ${red ? "text-min-red" : "text-bpn-green"}`}>{value}</span>
    <span className="block text-[13.5px] font-bold leading-snug mt-1.5">{label}</span>
  </div>
);

export default function HomePage() {
  // Deep links / cross-page nav land as "/#q1"; scroll after charts have sized the page.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }, 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {/* 0 — HOOK */}
      <ReportHeader
        id="top"
        tag="Research · December 2026"
        title="The Mixed Income Neighborhoods Overlay"
        links={[
          { href: "/memo/", label: "Memo to Council" },
          { href: "/faq/", label: "Questions and answers" },
          { href: "/data/", label: "Data and methodology" },
          { href: "/BPN_MIN_Memo.pdf", label: "PDF" },
        ]}
      >
          <p className="text-[17px] max-w-[62ch] mb-5">
            MIN was meant to produce affordable housing through private development. In four years it has
            produced {UNIT_LOSS.affordableUnitsProduced} affordable units, and its payment option has raised nothing for
            the Housing Trust Fund. Housing projects starting inside the overlay fell {drop(E.main.projects.insideChg)}, about as much as
            the {drop(E.main.projects.controlChg)} in comparable parts of the city. The exception is University City,
            the one high-rise market outside Center City, where starts fell {drop(E.ucVsCore.projects.insideChg)}{" "}
            against {drop(E.ucVsCore.projects.controlChg)} in the Center City core. The record, in five questions.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-2">
            <HeroStat value={String(UNIT_LOSS.affordableUnitsProduced)} label="affordable units produced, four years" red={false} />
            <HeroStat value="$0" label="to the Housing Trust Fund" />
            <HeroStat value={`−${drop(E.main.projects.insideChg)}`} label={`project starts inside MIN; −${drop(E.main.projects.controlChg)} in comparable areas`} red={false} />
            <HeroStat value={`−${drop(E.ucVsCore.projects.insideChg)}`} label={`project starts in University City; −${drop(E.ucVsCore.projects.controlChg)} in the Center City core`} />
          </div>
      </ReportHeader>

      {/* 0.5 — WHAT IS MIN */}
      <PageSection id="what" background="cream" heading="What is MIN?">
        <p className="text-gray-700 mb-4 max-w-3xl">
          The Mixed Income Neighborhoods overlay (/MIN, Zoning Code §14-533) took effect on July 18, 2022. Inside it,
          any project that develops 10 or more homes must make 20% of them affordable: rentals to households earning
          up to 40% of the area median income, homes for sale up to 60%. At least 15% must be on site. The ordinance
          provides no money toward those units.
        </p>
        <p className="text-gray-700 max-w-3xl">
          It covers West Philadelphia and University City, Kensington and Fairhill, Frankford, part of Hunting Park, and lots near the El in Council District 7. Council has amended it seven times and
          enlarged it twice.{" "}
          <Link href="/faq/" className="text-bpn-green-dark underline font-medium">
            Every bill, the exemptions and how it interacts with other bonuses
          </Link>
          .
        </p>
      </PageSection>

      {/* 1 — Q1 */}
      <PageSection id="q1" heading="1. Is MIN producing affordable housing?">
        <p className="text-gray-700 mb-4">
          Since taking effect in July 2022, MIN has produced{" "}
          <strong>{MIN_PIPELINE.delivered.affordableUnits} affordable units</strong> across{" "}
          {MIN_PIPELINE.delivered.projects} completed developments, per the City&rsquo;s 2025 Mixed Income
          Housing Program Report. Of the {MIH_2025_REPORT.affordableSince2017} affordable units the whole
          mixed-income program (voluntary bonus included) has created citywide since 2017, MIN accounts for{" "}
          {MIH_2025_REPORT.minAffordable}. The most recent completion in the City&rsquo;s records was in {INSIDE_MIN_BUILT.lastCompletion}.
        </p>
        <Callout variant="info" title="Approved, not built">
          <p>
            The City&rsquo;s 2025 report lists {MIN_PIPELINE.cityPipeline2025.projects} more MIN developments
            as approved but not built, holding {MIN_PIPELINE.cityPipeline2025.affordableUnits} affordable units.
            None of them has been completed.
          </p>
        </Callout>
        <p className="text-gray-600 mt-6">
          The second question is what happened to housing construction overall.
        </p>
      </PageSection>

      {/* 2 — Q2 */}
      <PageSection id="q2" background="cream" heading="2. Is it costing us housing overall?">
        <p className="text-gray-700 mb-6">
          Across the overlay as a whole, the permit record does not show it. Housing construction slowed across the
          city after 2022, and it slowed about as much inside MIN as in similar neighborhoods outside it. In the four
          years before the 2021 tax-abatement rush, about {Math.round(E.main.projects.insideBase)} projects of 10 or
          more homes started inside MIN&rsquo;s boundaries each year. Since MIN took effect in July 2022, about{" "}
          {Math.round(E.main.projects.insidePost)} a year have, a {drop(E.main.projects.insideChg)} decline. In areas
          outside MIN with similar home prices, starts fell {drop(E.main.projects.controlChg)}. Counted in homes, the
          declines are {drop(E.main.units.insideChg)} and {drop(E.main.units.controlChg)}. The clear exception is
          University City, below.
        </p>

        <div className="mb-3">
          <ProductionDeclineChart />
        </div>
        <p className="text-sm text-gray-500 mb-6">
          A project is counted in the year of its first permit, usually the zoning permit. Comparable areas are
          census tracts outside MIN whose home sale prices before 2020 fall in the same range as the tracts inside
          it. The gap between the top and bottom bars is {E.main.projects.gap} percentage points. Large projects are few and
          uneven from year to year, so the estimate is imprecise: its 95% range is {sg(E.main.projects.gapLow)} to{" "}
          {E.main.projects.gapHigh} points for projects and {sg(E.main.units.gapLow)} to {E.main.units.gapHigh} for
          homes. Both ranges include zero, so a gap of this size could be chance. Other ways of choosing comparable
          areas give gaps of {E.gapRangeAcrossControls.projects[0]} to {E.gapRangeAcrossControls.projects[1]} points
          for projects and {E.gapRangeAcrossControls.units[0]} to {E.gapRangeAcrossControls.units[1]} for homes. The
          ranges for District 3 and District 7 alone also include zero.
        </p>
        <p className="text-gray-700 mb-6">
          The comparison also starts from a high point. MIN neighborhoods had a building boom of their own just
          before the overlay: in the six years from 2012 to 2018 they had {earlyLow}% to {earlyHigh}% of the starts in
          MIN and comparable areas combined, and from 2018 to 2022 as much as {Math.max(shareOf("2018–19"), shareOf("2021–22"))}%.
          Under MIN their share went back to between{" "}
          {Math.min(shareOf("2022–23"), shareOf("2023–24"), shareOf("2024–25"))}% and{" "}
          {Math.max(shareOf("2022–23"), shareOf("2023–24"), shareOf("2024–25"))}% for three years, then fell to{" "}
          {shareOf("2025–26")}% in the year to July 2026, when only{" "}
          {YS.find((y) => y.label === "2025–26")!.inside} projects started inside MIN.
        </p>
        <p className="text-gray-700 mb-6">
          A second test looks at sites instead of projects, and it points the other way. Among{" "}
          {E.parcelOdds.sites.toLocaleString()} privately owned parcels already zoned for 10 or more homes, a site
          inside MIN became about half as likely to get a project as a site in a tract with similar prices outside it
          (odds ratio {E.parcelOdds.matched.or}, 95% range {E.parcelOdds.matched.low} to {E.parcelOdds.matched.high}).
          Among sites within 1,500 feet of the MIN line, there is no difference ({E.parcelOdds.near1500.or}, range{" "}
          {E.parcelOdds.near1500.low} to {E.parcelOdds.near1500.high}). Neither test is precise enough to settle the
          question for the overlay as a whole.
        </p>
        <Callout variant="info" title="Corrected December 15, 2026">
          <p>
            An earlier version of this page reported a gap of 14 points in project starts and a 73% decline in West
            Philadelphia&rsquo;s part of MIN. That analysis missed 266 permit records whose parcel accounts the City
            retired after lots were merged. With those projects restored, the
            gap is {E.main.projects.gap} points overall and {E.district3.projects.gap} in District 3, and neither is
            distinguishable from zero. The University City finding and the affordable unit counts did not change
            materially.
          </p>
        </Callout>
        <div className="mb-6" />

        <h3 className="font-(family-name:--font-display) text-lg font-black mb-3">
          Where MIN applies and what has been proposed there
        </h3>
        <div className="mb-3">
          <MinMap />
        </div>
        <p className="text-sm text-gray-500 mb-6">
          MIN has been enlarged twice: the 54th to 63rd Street corridor in April 2023, and a few blocks near 49th
          Street and Woodland Avenue in June 2025 (too small to draw here). See{" "}
          <Link href="/faq/#bills" className="text-bpn-green-dark underline">every bill that has changed MIN</Link>. Circles
          are projects of 10+ homes with a zoning permit issued since July 18, 2022; colors show each
          project&rsquo;s status today.
        </p>

        <h3 className="font-(family-name:--font-display) text-lg font-black mb-3">
          University City stopped tracking Center City
        </h3>
        <p className="text-gray-700 mb-4">
          The clearest case is University City, the one place outside Center City where high-rise housing has been
          built in volume. University City here means the part of the overlay inside the University City
          District&rsquo;s boundary, from the Schuylkill River west to 50th Street. In the four years before the
          abatement rush, {E.ucSize.uc.before.projects} projects of 10 or more homes started there, with{" "}
          {E.ucSize.uc.before.homes.toLocaleString()} homes. In four years under MIN,{" "}
          {E.ucSize.uc.underMin.projects} have, with {E.ucSize.uc.underMin.homes.toLocaleString()} homes. The
          Center City core kept most of its pace: {E.ucSize.core.before.projects} projects before,{" "}
          {E.ucSize.core.underMin.projects} under MIN.
        </p>
        <div className="mb-4">
          <UniversityCityChart />
        </div>
        <DataTable
          caption="Housing projects of 10+ homes started, July 2016–July 2020 against July 2022–July 2026"
          headers={["", "Projects 2016–20", "Projects 2022–26", "Homes 2016–20", "Homes 2022–26", "Projects of 100+ homes 2016–20", "Projects of 100+ homes 2022–26"]}
          rows={(
            [["University City (MIN)", E.ucSize.uc], ["Center City core (no MIN)", E.ucSize.core], ["Greater Center City (no MIN)", E.ucSize.greater]] as const
          ).map(([name, x]) => [
            name, String(x.before.projects), String(x.underMin.projects), x.before.homes.toLocaleString(),
            x.underMin.homes.toLocaleString(), String(x.before.big), String(x.underMin.big),
          ])}
          highlightRow={0}
        />
        <p className="text-gray-700 mt-4 mb-4">
          The largest University City project started before MIN had {E.ucSize.uc.before.largest} homes. The
          largest started under it has {E.ucSize.uc.underMin.largest}. Of the earlier projects,{" "}
          {E.ucSize.ucBeforeEastOf40th} were east of 40th Street, beside the universities and hospitals. Of the projects started under
          MIN, {E.ucSize.ucUnderMinEastOf40th === 0 ? "none is" : `${E.ucSize.ucUnderMinEastOf40th} are`}.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Project starts fell {drop(E.ucVsCore.projects.insideChg)} in University City,{" "}
          {drop(E.ucVsCore.projects.controlChg)} in the Center City core and{" "}
          {drop(E.ucVsGreater.projects.controlChg)} in greater Center City. The gap is{" "}
          {E.ucVsCore.projects.gap} points against the core (95% range {sg(E.ucVsCore.projects.gapLow)} to{" "}
          {E.ucVsCore.projects.gapHigh}) and {E.ucVsGreater.projects.gap} against greater Center City (
          {sg(E.ucVsGreater.projects.gapLow)} to {E.ucVsGreater.projects.gapHigh}
          {spansZero(E.ucVsGreater.projects) ? ", a range that includes zero" : ""}). Counted in homes, the gaps are{" "}
          {E.ucVsCore.units.gap} points against the core ({sg(E.ucVsCore.units.gapLow)} to {E.ucVsCore.units.gapHigh})
          and {E.ucVsGreater.units.gap} against greater Center City ({sg(E.ucVsGreater.units.gapLow)} to{" "}
          {E.ucVsGreater.units.gapHigh}). Had homes started in University City
          at greater Center City&rsquo;s pace, about {r100(E.ucVsGreater.units.shortfall)} more would have started
          there in four years (range {r100(E.ucVsGreater.units.shortfallLow)} to{" "}
          {r100(E.ucVsGreater.units.shortfallHigh)}). The counts are small. Other explanations, such as the wave of
          laboratory construction in University City after 2021, have not been tested.
        </p>

        <h3 className="font-(family-name:--font-display) text-lg font-black mb-3">
          By council district
        </h3>
        <DataTable
          caption="Project starts of 10+ homes a year, 2016–2020 against July 2022–July 2026, and the gap against comparable areas"
          headers={["Part of MIN", "Before", "Under MIN", "Change", "Comparable areas", "Gap (95% range)"]}
          rows={[
            ["District 3", `${E.district3.projects.insideBase}/yr`, `${E.district3.projects.insidePost}/yr`,
              `−${drop(E.district3.projects.insideChg)}`, `−${drop(E.district3.projects.controlChg)}`,
              `${E.district3.projects.gap} points (${sg(E.district3.projects.gapLow)} to ${E.district3.projects.gapHigh})`],
            ["District 7", `${E.district7.projects.insideBase}/yr`, `${E.district7.projects.insidePost}/yr`,
              `−${drop(E.district7.projects.insideChg)}`, `−${drop(E.district7.projects.controlChg)}`,
              `${E.district7.projects.gap} points (${sg(E.district7.projects.gapLow)} to ${E.district7.projects.gapHigh})`],
          ]}
        />
        <p className="text-sm text-gray-500 mt-3 mb-6">
          MIN covers parts of Council Districts 3 and 7. Under the current council map, about 1,340 of its roughly
          38,500 parcels sit in District 4 and about 260 in District 8. Both districts&rsquo; ranges include zero, so
          neither gap can be told apart from chance.
        </p>

        <h3 className="font-(family-name:--font-display) text-lg font-black mb-3">
          Near the MIN line, by district
        </h3>
        <DataTable
          caption="Project starts of 10+ homes, 2016–2020 against July 2022–July 2026, inside MIN against the strip outside it. District 3 and 7 strips are measured from that district's part of the boundary."
          headers={["", "Comparison", "Projects (inside, outside)", "Inside", "Outside", "Gap (95% range)"]}
          rows={E.boundaryTable.map((r) => [
            r.area, r.label, `${r.nInside}, ${r.nControl}`, `−${drop(r.projects.insideChg)}`, `−${drop(r.projects.controlChg)}`,
            gapText(r.projects),
          ])}
        />
        <p className="text-sm text-gray-500 mt-3 mb-6">
          The comparison areas here are not price-matched, and the counts are small. In District 7, even the strip
          within 1,500 feet outside MIN lost {drop(D7_1500.controlChg)} of its starts.
        </p>

        <Callout variant="info" title="What the evidence does not show">
          <p className="mb-2">
            These comparisons cannot prove MIN caused any part of the decline. Interest rates, construction costs and the end of
            the full tax abatement hit the whole city. The question is whether they hit MIN areas harder, and three
            findings limit the answer.
          </p>
          <p className="mb-2">
            For the overlay as a whole, and for each council district, the gap in project starts is within what
            chance could produce. The one clear gap is in University City.
          </p>
          <p className="mb-2">
            Near the MIN line, the answer depends on the district and on how wide a strip you compare. In District 7
            there is no gap at any distance: starts fell {drop(D7_2500.insideChg)} inside MIN and{" "}
            {drop(D7_2500.controlChg)} in the strip within 2,500 feet outside it, so the slump there looks
            neighborhood-wide, not specific to MIN. In District 3 starts fell {drop(D3_2500.insideChg)} inside MIN and{" "}
            {drop(D3_2500.controlChg)} in the same-width strip outside it, a gap of {D3_2500.gap} points
            ({sg(D3_2500.gapLow)} to {D3_2500.gapHigh}); at 5,000 feet the gap is {D3_5000.gap} points
            ({sg(D3_5000.gapLow)} to {D3_5000.gapHigh}). Those ranges include zero. Overall,
            within 1,500 feet of the line the gap is {E.boundary1500.projects.gap} points, and it grows to{" "}
            {ALL_2500.gap} points at 2,500 feet, with ranges that include zero. A narrow strip
            next to MIN may also be affected by MIN itself, if projects moved across the line.
          </p>
          <p>
            Projects that did get zoning permits under MIN went on to building permits at the same rate as
            comparable projects elsewhere: about {Math.round(E.conversion.insideUnderMin.ever / 10)} in 10 in both.
          </p>
        </Callout>
        <p className="text-gray-600 mt-6">
          Even a mandate that slowed construction might be worth it if it were the only way to get affordable
          homes from private development. The next two questions look at the alternatives.
        </p>
      </PageSection>

      {/* 3 — Q3 */}
      <PageSection id="q3" heading="3. Is the mandate necessary, and can it work on its own?">
        <p className="text-gray-700 mb-4">
          Most affordable units in large projects inside the overlay come from subsidy, not the mandate. Building
          permits issued since July 2022 for projects of 10 or more homes inside MIN include{" "}
          <strong>{INSIDE_MIN_BUILT.affordableSubsidized} affordable units from subsidized developments</strong>{" "}
          (Low-Income Housing Tax Credit or public housing) and <strong>{INSIDE_MIN_BUILT.affordableMandate} to meet MIN&rsquo;s requirement</strong>.
          Affordable housing in Philadelphia comes mainly through tax credits, vouchers and the voluntary bonus.
        </p>
        <p className="text-gray-700 mb-6">
          Some MIN units rely on housing vouchers: the first completed MIN building leased all five of its affordable
          units to voucher holders. A voucher can pay more than MIN&rsquo;s rent cap. In all eight MIN ZIP codes
          studied here, the federal voucher payment standard is above the cap for every unit size.
        </p>

        <RentGapChart />

        <p className="text-gray-700 mb-6">
          Without a voucher, an unfunded mandate can pay for the affordable units only out of the market-rate units
          in the same building. That cross-subsidy works only where rents clear a break-even set by development cost.
          The dial below shows where each MIN neighborhood lands, for any mandate you set.
        </p>
        <SubsidyDial />
        <p className="text-gray-600 mt-6">
          Philadelphia already runs a voluntary program for affordable units in private buildings.
        </p>
      </PageSection>

      {/* 4 — Q4 */}
      <PageSection id="q4" background="cream" heading="4. How does it compare with the voluntary bonus?">
        <p className="text-gray-700 mb-6">
          Philadelphia runs two programs for this: the voluntary Mixed Income Housing Bonus and the mandatory MIN
          overlay. The voluntary one has produced more.
        </p>
        <DataTable
          headers={["", "Voluntary bonus (MIHB)", "MIN (mandate)"]}
          rows={[
            ["Affordable units built, since 2017", fmt(CUMULATIVE_COMPARISON.mihb.affordableCreated), fmt(CUMULATIVE_COMPARISON.min.affordableDelivered)],
            ["Contributed to the Housing Trust Fund", CUMULATIVE_COMPARISON.mihb.revenueLabel, CUMULATIVE_COMPARISON.min.revenueLabel],
            ["Mechanism", "Extra floor area in exchange for affordable units or a payment", "20% at 40% AMI required, no subsidy"],
            ["Fee-in-lieu option", "Available by right", "Last 5 of 20 points only, by waiver"],
          ]}
        />
        <p className="text-gray-700 mt-4">
          The incentive has produced roughly ten times the affordable units of the mandate, and funds the trust fund
          the mandate does not. MIN does allow a payment in lieu, but only for part of the requirement. Under
          &sect;14-533(3)(b)(.1), a developer can ask the Department of Planning and Development for a waiver to pay a
          fee, or to build the units off site within half a mile, for the last 5 of the 20 points. The fee is $9 per
          square foot of the maximum floor area allowed in RM-2/3/4, RMX, IRMX and CMX-3/4/5 districts, and $10,900
          per allowed unit in RM-1 and CMX-1/2/2.5. The first 15% must be built on site, with no buyout. The option
          has raised nothing. The City&rsquo;s 2024 program report says no MIN project had been granted a waiver, and
          its 2025 report lists no MIN payment.
        </p>
        <p className="text-gray-600 mt-6">
          Both programs bear on the City&rsquo;s largest housing commitment.
        </p>
      </PageSection>

      {/* 5 — Q5 */}
      <PageSection id="q5" heading="5. What is it doing to the H.O.M.E. Initiative?">
        <p className="text-gray-700 mb-6">
          The Parker administration&rsquo;s {HOME.total} H.O.M.E. Initiative aims to create and preserve{" "}
          {HOME.homes} homes, {HOME.newUnits} of them new construction, financed partly by an {HOME.bond} bond.
          MIN works against it three ways.
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          <Callout variant="warning" title="Supply">
            <p>The plan counts on {HOME.newUnits} new homes. University City, the one place outside Center City where high-rise housing has been built in volume, is inside MIN, and its project starts are down {drop(E.ucVsCore.projects.insideChg)} from before 2020, against {drop(E.ucVsCore.projects.controlChg)} in the Center City core.</p>
          </Callout>
          <Callout variant="warning" title="Money">
            <p>The plan relies on an {HOME.bond} bond, which the City must repay. MIN&rsquo;s narrow fee-in-lieu option has raised {CUMULATIVE_COMPARISON.min.revenueLabel} since 2022. The voluntary bonus has brought the Housing Trust Fund {CUMULATIVE_COMPARISON.mihb.revenueLabel}, which needs no repayment.</p>
          </Callout>
          <Callout variant="warning" title="Transit">
            <p>Inside the overlay, the larger buildings the zoning code allows near transit (Table 14-533-4) come only with the 20% requirement. Transit-oriented zoning adds homes there only where a project can carry the mandate.</p>
          </Callout>
        </div>
      </PageSection>

      {/* 6 — CLOSE */}
      <PageSection id="close" background="cream" heading="Fund it, or repeal it.">
        <p className="text-gray-700 mb-4">
          MIN puts the whole cost of its affordable units on the developer. Where rents cannot cover that cost, the
          building is not built. The City has two ways to respond: pay for the affordable units, or drop the
          requirement. This analysis does not choose between them. What the evidence does not support is treating
          the mandate as free.
        </p>
        <p className="text-gray-700 mb-4">
          The cost can be estimated. Renting a new 2-bedroom at MIN&rsquo;s 40% of AMI instead of at market takes roughly{" "}
          <strong>{usd(subsidy2br40)} a month</strong> ({usd(subsidy2br40 * 12)} a year) in the average MIN neighborhood.
          The calculator above shows the figure for each unit size and depth of affordability.
        </p>
        <Callout variant="info" title="Other states pay for it">
          <p>
            Florida requires cities and counties with inclusionary rules to fully offset their cost to developers. In
            March 2026, Oregon barred cities and counties in the Portland region, other than Portland, from enforcing
            them without offsetting their cost, starting in 2028 (SB 1521). Portland itself has offset its program with
            tax exemptions since 2024.
          </p>
        </Callout>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link href="/memo/" className="px-5 py-2.5 bg-bpn-green text-white rounded text-sm font-bold hover:bg-bpn-green-dark">
            Read the full memo
          </Link>
          <Link href="/data/" className="px-5 py-2.5 border border-bpn-green text-bpn-green-dark rounded text-sm font-bold hover:bg-bpn-card">
            Data and methodology
          </Link>
        </div>
      </PageSection>
    </>
  );
}
