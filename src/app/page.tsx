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
const D7_1500 = near("District 7", "Within 1,500 ft").projects;

// Main measure: projects counted by zoning permit date (MIN applies to applications filed on or after July 18, 2022)
const Z = E.zoning;
const ZS = Z.yearlyShare;
const zShare = (label: string) => ZS.find((y) => y.label === label)!;
const zBefore = ZS.filter((y) => ["2017–18", "2018–19", "2019–20", "2020–21", "2021–22"].includes(y.label));
const zBeforeLow = Math.min(...zBefore.map((y) => y.share));
const zBeforeHigh = Math.max(...zBefore.map((y) => y.share));
const zLatest = zShare("2025–26");
const zMin = Math.min(...ZS.map((y) => y.share));
const zTied = ZS.filter((y) => y.label !== "2025–26" && y.share === zLatest.share).map((y) => y.label);
const zLowText =
  zLatest.share > zMin
    ? `above the low of ${zMin}%`
    : zTied.length
      ? `tied with ${zTied.join(" and ")} for the lowest in data that begin in 2016`
      : "the lowest in data that begin in 2016";

const fmt = (n: number) => n.toLocaleString();
const pts = (n: number) => `${sg(n)} ${Math.abs(n) === 1 ? "point" : "points"}`;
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
            produced {UNIT_LOSS.affordableUnitsProduced} affordable units. The open question is whether it is also
            holding back private building, or whether the market slump since 2022 would have happened anyway. MIN
            applies to zoning applications filed after July 18, 2022, so we count projects when they get their zoning
            permit. Homes in zoning permits for projects of 10 or more fell {drop(Z.main.units.insideChg)} inside MIN,
            against {drop(Z.main.units.controlChg)} in comparable parts of the city. The drop is concentrated in West
            Philadelphia, University City above all. In Kensington and Frankford it matches comparable areas. The record,
            in five questions.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-2">
            <HeroStat value={String(UNIT_LOSS.affordableUnitsProduced)} label="affordable units produced, four years" red={false} />
            <HeroStat value={`−${drop(Z.main.units.insideChg)}`} label={`homes in zoning permits inside MIN; −${drop(Z.main.units.controlChg)} in comparable areas`} />
            <HeroStat value={`−${drop(Z.ucVsCore.units.insideChg)}`} label={`homes in zoning permits in University City; −${drop(Z.ucVsCore.units.controlChg)} in the Center City core`} />
            <HeroStat value={String(Z.kpi.private)} label={`privately financed projects of 10+ homes filed under MIN that have received zoning permits inside it, ${fmt(Z.kpi.privateHomes)} homes`} />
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
          It covers West Philadelphia and University City, Kensington and Fairhill, Frankford, part of Hunting Park, and lots near the L in Council District 7. Council has amended it seven times and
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
          The second question is whether it is holding back private building.
        </p>
      </PageSection>

      {/* 2 — Q2 */}
      <PageSection id="q2" background="cream" heading="2. Is it holding back private development?">
        <p className="text-gray-700 mb-4">
          MIN applies only to projects whose zoning application was filed on or after July 18, 2022. A building
          permit issued since then can belong to a project zoned years earlier under the old rules, so we count
          projects when they receive their zoning permit, the stage at which a developer decides to try. In the four
          years before the 2021 tax-abatement rush, zoning permits inside MIN&rsquo;s boundaries covered about{" "}
          {Math.round(Z.main.projects.insideBase)} projects of 10 or more homes a year, with about{" "}
          {r100(Z.main.units.insideBase)} homes. In four years under MIN, they have covered about{" "}
          {Math.round(Z.main.projects.insidePost)} projects and {r100(Z.main.units.insidePost)} homes a year: a{" "}
          {drop(Z.main.units.insideChg)} drop in homes. In areas outside MIN with similar home prices, homes in zoning
          permits fell {drop(Z.main.units.controlChg)}.
        </p>
        <p className="text-gray-700 mb-4">
          Since MIN took effect, {Z.kpi.private} privately financed projects of 10 or more homes whose zoning
          applications were filed under its rules have received zoning permits inside the overlay, with{" "}
          {fmt(Z.kpi.privateHomes)} homes in all. Another {Z.kpi.aroundCutoff} were filed within days of July 18, 2022,
          too close to the date to place. The full list is on the{" "}
          <Link href="/data/#kpi" className="text-bpn-green-dark underline font-medium">Data page</Link>.
        </p>

        <div className="mb-3">
          <ProductionDeclineChart />
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Zoning permits for new buildings and additions; repeat permits on the same parcel within three years, and
          extensions of an earlier approval, count as one project. Permits for antennas, canopies and similar work
          are left out. Comparable areas are census tracts outside MIN whose home sale prices before 2020 fall in
          the same range as the tracts inside it. The gap in homes is {gapText(Z.main.units)}: {Math.round(Z.main.units.sharePositive * 100)}% of
          resampled estimates show a gap, but the 95% range includes zero. Counted in projects rather than homes,
          the gap is {gapText(Z.main.projects)}. Leaving out the first six months under MIN, when most new permits
          had been applied for under the old rules, the gap in homes is {gapText(Z.excludeFirstSixMonths.units)}.
        </p>
        <p className="text-gray-700 mb-6">
          <strong>Filing dates.</strong> The City&rsquo;s data give the date a zoning permit was issued, not the date
          it was applied for. Permit numbers are assigned in order when an application is filed, which shows that{" "}
          {Z.filedBefore.inside} of the {Z.filedBefore.insidePost} projects inside MIN with permits issued under MIN
          were filed before it took effect, against {Z.filedBefore.control} of {Z.filedBefore.controlPost} in
          comparable areas. Developers rushed to file in MIN areas first. Counting only applications filed under MIN,
          on both sides, the gap is {gapText(Z.filedOnly.units)} in homes and {gapText(Z.filedOnly.projects)} in
          projects, against {gapText(Z.main.units)} and {gapText(Z.main.projects)} counting by issue date: the gap
          in projects widens and the gap in homes barely moves. Some of that rush moved projects earlier rather than
          adding new ones.
        </p>

        <h3 className="font-(family-name:--font-display) text-lg font-black mb-3">
          Where the drop is
        </h3>
        <DataTable
          caption="Homes a year in zoning permits for projects of 10+ homes, July 2016–July 2020 against July 2022–July 2026"
          headers={["Part of MIN", "Before", "Under MIN", "Change", "Comparison", "Gap in homes (95% range)", "Gap in projects"]}
          rows={(
            [
              ["All of MIN", Z.main, "comparable areas"],
              ["District 3 (West Philadelphia)", Z.district3, "comparable areas"],
              ["University City", Z.ucVsCore, "Center City core"],
              ["District 7 (Kensington to Frankford)", Z.district7, "comparable areas"],
            ] as const
          ).map(([name, x, vs]) => [
            name, fmt(Math.round(x.units.insideBase)), fmt(Math.round(x.units.insidePost)), `−${drop(x.units.insideChg)}`,
            `−${drop(x.units.controlChg)} (${vs})`,
            x === Z.district7 ? pts(x.units.gap) : gapText(x.units),
            x === Z.district7 ? pts(x.projects.gap) : gapText(x.projects),
          ])}
          highlightRow={2}
        />
        <p className="text-sm text-gray-500 mt-3 mb-6">
          University City is the part of MIN inside the University City District&rsquo;s boundary, part of District 3.
          District 7 had few large projects before 2020, so its range is too wide to report; its change matches the
          comparable areas almost exactly. MIN also covers small parts of Districts 4 and 8.
        </p>

        <Callout variant="warning" title="The trend before MIN">
          <p className="mb-2">
            MIN neighborhoods were booming before the overlay. From 2016&ndash;18 to 2018&ndash;20, projects in zoning
            permits rose {Z.placebo2018.insideProjects}% inside MIN&rsquo;s boundaries and fell{" "}
            {Math.abs(Z.placebo2018.controlProjects)}% in the comparable areas; homes rose {Z.placebo2018.insideHomes}%
            and {Z.placebo2018.controlHomes}%. Part of the drop since 2022 could be that boom ending rather than MIN.
          </p>
          <p>
            The share of large-project zoning permits that were inside MIN, among MIN and comparable areas, was{" "}
            {zShare("2016–17").share}% in 2016&ndash;17 and {zBeforeLow}% to {zBeforeHigh}% from 2017 to 2022. It
            was {zShare("2022–23").share}% in MIN&rsquo;s first year, when many permits had been applied for under the
            old rules, then {zShare("2023–24").share}% and {zShare("2024–25").share}%, and {zLatest.share}% in the year to
            July 2026, {zLowText}. That year
            had only {zLatest.inside} projects inside MIN, so one year proves little, but the share has fallen, not
            recovered.
          </p>
        </Callout>
        <div className="mb-6" />

        <h3 className="font-(family-name:--font-display) text-lg font-black mb-3">
          Other tests
        </h3>
        <p className="text-gray-700 mb-4">
          <strong>Construction starts.</strong> Counted by building permit date instead, which includes projects zoned
          before MIN, housing starts fell {drop(E.main.projects.insideChg)} inside MIN and{" "}
          {drop(E.main.projects.controlChg)} in comparable areas, a gap of {gapText(E.main.projects)} in projects and{" "}
          {gapText(E.main.units)} in homes. The gap is smaller because many projects that started construction
          under MIN were zoned before it took effect.
        </p>
        <p className="text-gray-700 mb-4">
          <strong>Sites.</strong> Among {E.parcelOdds.sites.toLocaleString()} privately owned parcels already zoned
          for 10 or more homes, a site inside MIN was about half as likely to get a project as a site in a tract with
          similar prices outside it (odds ratio {E.parcelOdds.matched.or}, 95% range {E.parcelOdds.matched.low} to{" "}
          {E.parcelOdds.matched.high}). Among sites within 1,500 feet of the MIN line, there is no difference (
          {E.parcelOdds.near1500.or}, range {E.parcelOdds.near1500.low} to {E.parcelOdds.near1500.high}).
        </p>
        <p className="text-gray-700 mb-6">
          <strong>Follow-through.</strong> Projects that did get zoning permits under MIN went on to building permits
          at about the same rate as comparable projects elsewhere: {E.conversion.insideUnderMin.m24}% within two
          years, against {E.conversion.controlUnderMin.m24}%. Any effect is in projects that are never proposed.
        </p>
        <Callout variant="info" title="Corrected December 15, 2026">
          <p>
            An earlier version of this page counted projects by building permit date and reported a gap of 14 points
            in project starts and a 73% decline in West Philadelphia&rsquo;s part of MIN. That count missed 266 permit
            records whose parcel accounts the City retired after lots were merged; with them restored, the gap in
            starts is {E.main.projects.gap} points. This page now counts projects by zoning permit date, because that
            is when MIN applies.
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
          {E.ucSize.core.underMin.projects} under MIN. At the zoning stage the drop is larger: homes in zoning permits
          fell {drop(Z.ucVsCore.units.insideChg)} in University City and {drop(Z.ucVsCore.units.controlChg)} in the
          Center City core.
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
          Near the MIN line: construction starts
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

        <Callout variant="info" title="What we can and cannot say">
          <p className="mb-2">
            <strong>Certain:</strong> MIN has produced {UNIT_LOSS.affordableUnitsProduced} affordable units in four
            years, all in District 7, and its payment option has raised nothing.
          </p>
          <p className="mb-2">
            <strong>Evidence of harm:</strong> homes proposed in West Philadelphia&rsquo;s part of MIN, University City above
            all, fell far more than in comparable places, and MIN sites were about half as likely to get a
            project. These are the neighborhoods where market rents come closest to supporting new buildings, so they
            are where a mandate would bite.
          </p>
          <p>
            <strong>Not yet provable:</strong> that MIN caused the overlay-wide decline. Interest rates, construction
            costs and the end of the full tax abatement hit the whole city, MIN neighborhoods were coming off a boom,
            and the counts are small. In District 7 there is no gap at all, and near the MIN line the gap in starts is
            small. Supporters who say MIN needs more time have a point only if the share of projects inside MIN
            recovers; so far it has fallen.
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
            <p>The plan counts on {HOME.newUnits} new homes. University City, the one place outside Center City where high-rise housing has been built in volume, is inside MIN, and homes in its zoning permits are down {drop(Z.ucVsCore.units.insideChg)} from before 2020, against {drop(Z.ucVsCore.units.controlChg)} in the Center City core.</p>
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
          building is not built. Whether or not MIN is what slowed private building, it has produced almost nothing
          on its own, so keeping it unchanged buys neither housing nor affordability. The City has two ways to make it
          work: pay for the affordable units, or drop the requirement. What the evidence does not support is treating
          the mandate as free, or waiting to see.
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
