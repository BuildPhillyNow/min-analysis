"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ReportHeader } from "@/components/layout/ReportHeader";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { SubsidyDial } from "@/components/SubsidyDial";
import { RentGapChart } from "@/components/RentGapChart";
import { ProductionDeclineChart } from "@/components/ProductionDeclineChart";
import { FinancingByYearChart } from "@/components/FinancingByYearChart";
import { FilingTimelineChart } from "@/components/FilingTimelineChart";
import { ShareByYearChart } from "@/components/ShareByYearChart";
import { SelfFinanceTable } from "@/components/SelfFinanceTable";
import { IzProgramsTable } from "@/components/IzProgramsTable";
import { RecommendationsList } from "@/components/RecommendationsList";
import { SpikyPermitsChart } from "@/components/SpikyPermitsChart";
import HOODS from "@/data/generated/min-neighborhoods.json";
import { UNIT_LOSS, MIN_PIPELINE, INSIDE_MIN_BUILT } from "@/data/min-stats";
import { MIH_2025_REPORT, CUMULATIVE_COMPARISON } from "@/data/mihb-stats";
import calc from "@/data/generated/min-calculator.json";
import { MinMap } from "@/components/MinMap";
import { TocGateChart } from "@/components/TocGateChart";
import { TOC_GATE } from "@/data/toc-gate";
import mapData from "@/data/generated/min-map.json";
import { E, drop, sg, r100, spansZero, gapText } from "@/data/evidence";
import { StatTiles, SubHead, Note } from "@/components/data/DataParts";

const MAPY = mapData.years.inside;

const near = (area: string, label: string) =>
  E.boundaryTable.find((r) => r.area === area && r.label === label)!;
const D7_1500 = near("District 7", "Within 1,500 ft").projects;

// Main measure: projects counted by zoning permit date (MIN applies to applications filed on or after July 18, 2022)
const Z = E.zoning;
const ZS = Z.yearlyShare;
const zShare = (label: string) => ZS.find((y) => y.label === label)!;
const zLatest = zShare("2025–26");
const zMin = Math.min(...ZS.map((y) => y.share));
const zTied = ZS.filter((y) => y.label !== "2025–26" && y.share === zLatest.share).map((y) => y.label);
const hoodUC = HOODS.rows.find((r) => r.name === "University City")!;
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
        tag="Build Philly Now · Research · December 2026"
        title="Four Years of MIN"
        cover
        links={[
          { href: "/memo/", label: "Memo to Council" },
          { href: "/faq/", label: "Questions and answers" },
          { href: "/data/", label: "Data and methodology" },
          { href: "/BPN_MIN_Memo.pdf", label: "PDF" },
        ]}
      >
          <p className="font-(family-name:--font-display) text-[20px] md:text-[26px] leading-snug text-bpn-ink max-w-[30ch] mb-8">
            Philadelphia&rsquo;s Mixed Income Neighborhoods overlay, July 2022 to December 2026: what it built, what it held back, and what it would cost to fix.
          </p>
          <p className="text-[18px] leading-relaxed max-w-[60ch] mb-3">
            MIN was meant to produce affordable housing through private development. In four years it has produced{" "}
            <strong>{UNIT_LOSS.affordableUnitsProduced} affordable units</strong>.
          </p>
          <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[62ch] mb-7">
            The open question is whether MIN is also holding back private building, or whether the slump since 2022 would
            have happened anyway. Counting homes in zoning permits for projects of 10 or more, MIN areas fell{" "}
            {drop(Z.main.units.insideChg)} and comparable parts of the city {drop(Z.main.units.controlChg)}. The drop is
            concentrated in West Philadelphia, University City above all.
          </p>
          <StatTiles
            tiles={[
              { big: String(UNIT_LOSS.affordableUnitsProduced), label: "affordable units produced in four years" },
              { big: `−${drop(Z.main.units.insideChg)}`, red: true, label: "homes in zoning permits inside MIN", sub: `−${drop(Z.main.units.controlChg)} in comparable areas` },
              { big: `${hoodUC.projectsBefore} → ${hoodUC.projectsUnder}`, red: true, label: "projects zoned in University City", sub: "four years before MIN, then four years under it" },
              { big: String(Z.kpi.private), label: "private projects zoned under MIN's rules", sub: `${fmt(Z.kpi.privateHomes)} homes, 10+ homes each` },
            ]}
          />
          <p className="text-[13px] text-bpn-muted mt-6 mb-1">
            The record, in five questions. MIN applies only to zoning applications filed on or after July 18, 2022.
          </p>
      </ReportHeader>

      {/* 0.5 — WHAT IS MIN */}
      <PageSection id="what" background="cream" kicker="Background" heading="What is MIN?">
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4 max-w-3xl">
          Philadelphia&rsquo;s Mixed Income Neighborhoods overlay (/MIN, Zoning Code §14-533) took effect on July 18, 2022. Any project of
          10 or more homes inside it must make 20% of them affordable: rentals for households earning up to 40% of area
          median income, homes for sale up to 60%. At least 15% must be on site. The ordinance provides no money for
          them.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch]">
          It covers West Philadelphia and University City, Kensington and Fairhill, Frankford, part of Hunting Park, and lots near the L in Council District 7. Council has amended it seven times and
          enlarged it twice.{" "}
          <Link href="/faq/" className="text-bpn-green-dark underline font-medium">
            Every bill, the exemptions and how it interacts with other bonuses
          </Link>
          .
        </p>
      </PageSection>

      {/* 1 — Q1 */}
      <PageSection id="q1" kicker="Question 1" heading="Is MIN producing affordable housing?">
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          Since July 2022, MIN has produced{" "}
          <strong>{MIN_PIPELINE.delivered.affordableUnits} affordable units</strong> in{" "}
          {MIN_PIPELINE.delivered.projects} completed developments, according to the City&rsquo;s 2025 Mixed Income
          Housing Program Report. That is {MIH_2025_REPORT.minAffordable} of the {MIH_2025_REPORT.affordableSince2017}{" "}
          affordable units the whole mixed-income program, voluntary bonus included, has created citywide since 2017. The most recent completion in the City&rsquo;s records was in {INSIDE_MIN_BUILT.lastCompletion}.
        </p>
        <p className="text-[13px] text-bpn-muted max-w-[68ch] mb-4">
          Note on the count: the City&rsquo;s 2025 appendix lists 24 affordable units across the same four
          developments. We count only the {MIN_PIPELINE.delivered.affordableUnits} at MIN&rsquo;s required
          40% of area median income, the figure the City&rsquo;s own text gives for MIN. Two of the four
          developments (W Norris Street and N Front Street) also carry units at the 50% limit of the voluntary
          bonus, which do not count toward MIN&rsquo;s requirement. The City&rsquo;s 2024 report says the first of the four to
          finish, 1615 Foulkrod St, leased all five of its affordable homes to households using Housing Choice
          Vouchers; the City does not report that for the homes finished in 2025.
        </p>
        <Callout variant="info" title="Approved, not built">
          <p>
            The City&rsquo;s 2025 report lists {MIN_PIPELINE.cityPipeline2025.projects} more MIN developments
            as approved but not built, holding {MIN_PIPELINE.cityPipeline2025.affordableUnits} affordable units.
            None of them has been completed. We count four ({MIN_PIPELINE.cityPipeline2025.ours.affordableUnits} affordable
            units): the fifth, 1450 Grays Ferry Ave, has 3 homes, below MIN&rsquo;s 10-home threshold, lies outside the
            overlay and got its zoning permit in May 2022, before MIN took effect.
          </p>
        </Callout>
      </PageSection>

      {/* 2 — Q2 */}
      <PageSection id="q2" background="cream" kicker="Question 2" heading="Is it holding back private development?">
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          MIN covers only applications filed on or after July 18, 2022, so we count projects at the zoning permit,
          when a developer decides to try. In the four years before the 2021
          tax-abatement rush, zoning permits inside MIN&rsquo;s boundaries covered about{" "}
          <strong>{r100(Z.main.units.insideBase)} homes a year</strong> in projects of 10 or more. Under MIN, about{" "}
          <strong>{r100(Z.main.units.insidePost)}</strong>: a <strong>{drop(Z.main.units.insideChg)} drop</strong>,
          against <strong>{drop(Z.main.units.controlChg)}</strong> in areas outside MIN with similar home prices.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          <strong>{Z.kpi.private} privately financed projects</strong> of 10 or more homes filed under MIN&rsquo;s rules
          have received zoning permits inside the overlay, with <strong>{fmt(Z.kpi.privateHomes)} homes</strong> in all.
          Another {Z.kpi.aroundCutoff} were filed within days of July 18, 2022, too close to place. The list is on the{" "}
          <Link href="/data/#kpi" className="text-bpn-green-dark underline font-medium">Data page</Link>.
        </p>
        <div className="mb-3">
          <FinancingByYearChart />
        </div>
        <Note className="mb-6">
          Tax credit or nonprofit: projects on PHFA&rsquo;s 9% tax-credit award lists or in HUD&rsquo;s tax-credit
          database (new construction, placed in service through 2024), plus three read by hand. Neither list covers 4%
          bond-financed projects not yet built, so a few recent projects counted as MIN-compliant or market rate may be
          tax-credit deals. Voluntary bonus: projects in the City&rsquo;s 2025 Mixed Income Housing Program Report.
        </Note>

        <div className="mb-3">
          <ProductionDeclineChart />
        </div>
        <Note className="mb-6">
          Zoning permits for new buildings and additions; repeat permits on the same parcel within three years, and
          extensions of an earlier approval, count as one project. Permits for antennas, canopies and similar work
          are left out. Comparable areas are census tracts outside MIN whose home sale prices before 2020 fall in
          the same range as the tracts inside it. The gap in homes is {gapText(Z.main.units)}: {Math.round(Z.main.units.sharePositive * 100)}% of
          resampled estimates show a gap, but the 95% range includes zero. Counted in projects rather than homes,
          the gap is {gapText(Z.main.projects)}. Leaving out the first six months under MIN, when most new permits
          had been applied for under the old rules, the gap in homes is {gapText(Z.excludeFirstSixMonths.units)}.
        </Note>
        <SubHead>A rush to file before MIN</SubHead>
        <div className="mb-3">
          <FilingTimelineChart />
        </div>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          The City&rsquo;s data date a zoning permit when it was issued; its permit number shows when it was filed.
          Developers in MIN areas filed early. Counting only applications filed under MIN, the gap is{" "}
          <strong>{pts(Z.filedOnly.projects.gap)}</strong> in projects (against {pts(Z.main.projects.gap)} by issue date)
          and <strong>{pts(Z.filedOnly.units.gap)}</strong> in homes (against {pts(Z.main.units.gap)}). Both ranges still
          include zero.
        </p>

        <SubHead>Where the drop is</SubHead>
        <DataTable
          caption="Homes a year in zoning permits for projects of 10+ homes, July 2016–July 2020 against July 2022–July 2026"
          headers={["Part of MIN", "Before", "Under MIN", "Change", "Comparison", "Gap in homes (95% range)", "Gap in projects"]}
          rows={(
            [
              ["All of MIN", Z.main, "comparable areas"],
              ["District 3 (West Philadelphia)", Z.district3, "comparable areas"],
              ["District 7 (Kensington to Frankford)", Z.district7, "comparable areas"],
            ] as const
          ).map(([name, x, vs]) => [
            name, fmt(Math.round(x.units.insideBase)), fmt(Math.round(x.units.insidePost)), `−${drop(x.units.insideChg)}`,
            `−${drop(x.units.controlChg)} (${vs})`,
            x === Z.district7 ? pts(x.units.gap) : gapText(x.units),
            x === Z.district7 ? pts(x.projects.gap) : gapText(x.projects),
          ])}
          highlightRow={1}
        />
        <Note className="mb-6">
          District 7 had few large projects before 2020, so its range is too wide to report. Its change matches the
          comparable areas because building fell sharply on both sides of the line. No gap there means the whole area is slow, not that MIN neighborhoods are doing well. MIN also covers small parts of Districts 4 and 8.
        </Note>

        <Callout variant="warning" title="The trend before MIN">
          <p>
            MIN neighborhoods were booming before the overlay. From 2016&ndash;18 to 2018&ndash;20, projects in zoning
            permits rose <strong>{Z.placebo2018.insideProjects}%</strong> inside MIN&rsquo;s boundaries and fell{" "}
            <strong>{Math.abs(Z.placebo2018.controlProjects)}%</strong> in the comparable areas. Part of the drop since
            2022 could be that boom ending rather than MIN.
          </p>
        </Callout>
        <div className="my-4">
          <ShareByYearChart />
        </div>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          MIN&rsquo;s share was <strong>{zLatest.share}%</strong> in the year to July 2026, {zLowText}. That year had only{" "}
          {zLatest.inside} projects inside MIN, so one year proves little, but the share has fallen, not recovered.
        </p>
        <div className="mb-6" />

        <SubHead>Other tests</SubHead>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          <strong>Construction starts.</strong> Counted by building permit date instead, which includes projects zoned
          before MIN, housing starts fell {drop(E.main.projects.insideChg)} inside MIN and{" "}
          {drop(E.main.projects.controlChg)} in comparable areas. The gap is {gapText(E.main.projects)} in projects and{" "}
          {gapText(E.main.units)} in homes. It is smaller because many projects that started construction
          under MIN were zoned before it took effect.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          <strong>Sites.</strong> Among {E.parcelOdds.sites.toLocaleString()} privately owned parcels already zoned
          for 10 or more homes, a site inside MIN was about half as likely to get a project as a site in a tract with
          similar prices outside it (odds ratio {E.parcelOdds.matched.or}, 95% range {E.parcelOdds.matched.low} to{" "}
          {E.parcelOdds.matched.high}). Among sites within 1,500 feet of the MIN line, there is no difference (
          {E.parcelOdds.near1500.or}, range {E.parcelOdds.near1500.low} to {E.parcelOdds.near1500.high}).
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          <strong>Follow-through.</strong> Projects that did get zoning permits under MIN went on to building permits
          at about the same rate as comparable projects elsewhere: {E.conversion.insideUnderMin.m24}% within two
          years, against {E.conversion.controlUnderMin.m24}%. Any effect is in projects that are never proposed.
        </p>

        <SubHead>Many projects zoned, few finished, and fewer starting</SubHead>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          Of the <strong>{MAPY.at(-1)!.total} projects</strong> of 10 or more homes (
          {fmt(MAPY.at(-1)!.totalHomes)} homes) with zoning approval inside MIN since it took effect, <strong>{MAPY.at(-1)!.completed} are
          finished</strong> ({MAPY.at(-1)!.completedHomes} homes), but only {MIN_PIPELINE.delivered.projects} of those are MIN projects: the
          other {MAPY.at(-1)!.completed - MIN_PIPELINE.delivered.projects} were filed before MIN took effect, used the voluntary bonus, or are
          tax-credit housing. Newly zoned projects there fell from{" "}
          <strong>{MAPY[0].newZoning}</strong> ({fmt(MAPY[0].newZoningHomes)} homes) in MIN&rsquo;s first year to{" "}
          <strong>{MAPY.at(-2)!.newZoning}</strong> ({fmt(MAPY.at(-2)!.newZoningHomes)} homes) in its fourth.
        </p>
        <div className="mb-3">
          <MinMap />
        </div>
        <Note className="mb-6">
          Projects of 10+ homes with a zoning permit issued since July 18, 2022, from City permit records; finished
          means a certificate of occupancy, whether or not the building is a MIN project. Projects whose zoning permit was
          issued before July 18, 2022 are not counted. MIN has been
          enlarged twice: the 54th to 63rd Street corridor in April 2023, and a few blocks near 49th Street and Woodland
          Avenue in June 2025 (too small to draw here). See{" "}
          <Link href="/faq/#bills" className="text-bpn-green-dark underline">every bill that has changed MIN</Link>.{" "}
          <Link href="/data/#comparable-areas" className="text-bpn-green-dark underline">What the comparable areas are</Link>.
        </Note>

        <SubHead>Where MIN bites</SubHead>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          The drop is not even. In University City, the City&rsquo;s neighborhood around Penn and Drexel,{" "}
          <strong>{hoodUC.projectsBefore} projects</strong> of 10 or more homes ({fmt(hoodUC.homesBefore)} homes) got
          zoning permits in the four years before MIN. In four years under it: <strong>{hoodUC.projectsUnder}</strong>.
          Spruce Hill, East Kensington and Old Kensington fell by more than comparable areas did. West Kensington, Mantua
          and West Powelton held up better, and Frankford gained.
        </p>
        <div className="mb-4">
          <SpikyPermitsChart />
        </div>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          Inside MIN, projects of 10 or more homes now arrive a few at a time. Since July 2022 one quarter had no permits
          at all. The largest recent quarter, a few hundred homes in late 2024, is mostly one project. The largest
          University City project started before MIN had {E.ucSize.uc.before.largest} homes; the largest started under it
          has {E.ucSize.uc.underMin.largest}. The counts are small, and other explanations, such as the wave of laboratory
          construction in University City after 2021, have not been tested.
        </p>

        <SubHead>Near the MIN line: construction starts</SubHead>
        <DataTable
          caption="Project starts of 10+ homes, 2016–2020 against July 2022–July 2026, inside MIN against the strip outside it. District 3 and 7 strips are measured from that district's part of the boundary."
          headers={["", "Comparison", "Projects (inside, outside)", "Inside", "Outside", "Gap (95% range)"]}
          rows={E.boundaryTable.map((r) => [
            r.area, r.label, `${r.nInside}, ${r.nControl}`, `−${drop(r.projects.insideChg)}`, `−${drop(r.projects.controlChg)}`,
            gapText(r.projects),
          ])}
        />
        <Note className="mb-6">
          The comparison areas here are not price-matched, and the counts are small. In District 7, even the strip
          within 1,500 feet outside MIN lost {drop(D7_1500.controlChg)} of its starts.
        </Note>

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
            and the counts are small. District 7 shows no gap because building fell almost as much outside MIN, and
            near the MIN line the gap in starts is small. Supporters who say MIN needs more time have a point only if
            the share of projects inside MIN recovers. So far it has fallen.
          </p>
        </Callout>
      </PageSection>

      {/* 3 — Q3 */}
      <PageSection id="q3" kicker="Question 3" heading="Is the mandate necessary, and can it work on its own?">
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          MIN has produced few affordable homes: {MIN_PIPELINE.delivered.affordableUnits}, in the four finished MIN
          projects, by the City&rsquo;s count. Affordable housing in Philadelphia comes mainly through tax credits,
          vouchers and the voluntary bonus.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          Some MIN units rely on housing vouchers. The first completed MIN building leased all five of its affordable
          units to voucher holders. A voucher can pay more than MIN&rsquo;s rent cap: in all eight MIN ZIP codes
          studied, the federal payment standard is above the cap for every unit size.
        </p>

        <RentGapChart />

        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          Without a voucher, an unfunded mandate pays for the affordable units out of the market-rate units
          in the same building. That works only where rents clear a break-even set by development cost.
          The dial shows where each MIN neighborhood lands for any mandate you set.
        </p>
        <SubsidyDial />
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mt-6 mb-4">
          The table runs the same test at other settings. The voluntary bonus asks for half the
          share of homes (10% against 20%) at shallower affordability (50% or 60% of area median income against 40%),
          and adds floor area on top. The deeper and larger the requirement, the higher the rent a new building needs.
        </p>
        <SelfFinanceTable />
      </PageSection>

      {/* 4 — Q4 */}
      <PageSection id="q4" background="cream" kicker="Question 4" heading="How does it compare with the voluntary bonus?">
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          Philadelphia runs two programs for this: the voluntary Mixed Income Housing Bonus and the mandatory MIN
          overlay. The voluntary one has produced more.
        </p>
        <DataTable
          headers={["", "Voluntary bonus (MIHB)", "MIN (mandate)"]}
          rows={[
            ["Affordable units built, since 2017", fmt(CUMULATIVE_COMPARISON.mihb.affordableCreated), fmt(CUMULATIVE_COMPARISON.min.affordableDelivered)],
            ["Contributed to the Housing Trust Fund", CUMULATIVE_COMPARISON.mihb.revenueLabel, CUMULATIVE_COMPARISON.min.revenueLabel],
            ["Mechanism", "Extra floor area in exchange for affordable units or a payment", "20% at 40% AMI required, no subsidy"],
            ["Share and depth", "10% of homes at 50% or 60% AMI", "20% of homes at 40% AMI"],
            ["Fee-in-lieu option", "Available by right", "Last 5 of 20 points only, by waiver"],
          ]}
        />
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mt-4">
          The voluntary bonus has produced roughly ten times the affordable units of the mandate, and it pays into the
          Housing Trust Fund. MIN&rsquo;s payment option has raised nothing.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mt-4">
          MIN allows a payment in lieu for only part of the requirement. Under &sect;14-533(3)(b)(.1), a developer can
          ask the Department of Planning and Development for a waiver to pay a fee, or to build the units off site
          within half a mile, for the last 5 of the 20 points. The first 15% must be built on site.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mt-4">
          The fee is $9 per square foot of the maximum floor area allowed in RM-2/3/4, RMX, IRMX and CMX-3/4/5
          districts, and $10,900 per allowed unit in RM-1 and CMX-1/2/2.5. The City&rsquo;s 2024 program report says
          no MIN project had been granted a waiver. Its 2025 report lists no MIN payment.
        </p>
      </PageSection>

      {/* 5 — Q5 */}
      <PageSection id="q5" kicker="Question 5" heading="What is it doing to the H.O.M.E. Initiative?">
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-6">
          The Parker administration&rsquo;s {HOME.total} H.O.M.E. Initiative aims to create and preserve{" "}
          {HOME.homes} homes, {HOME.newUnits} of them new construction, financed partly by an {HOME.bond} bond.
          MIN works against it in three ways.
        </p>
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          <Callout variant="warning" title="Supply">
            <p>The plan counts on {HOME.newUnits} new homes. University City, the one place outside Center City where high-rise housing has been built in volume, is inside MIN, and homes in its zoning permits are down {drop(Z.ucVsCore.units.insideChg)} from before 2020, against {drop(Z.ucVsCore.units.controlChg)} in the Center City core.</p>
          </Callout>
          <Callout variant="warning" title="Money">
            <p>The plan relies on an {HOME.bond} bond, which the City must repay. MIN&rsquo;s narrow fee-in-lieu option has raised {CUMULATIVE_COMPARISON.min.revenueLabel} since 2022. The voluntary bonus has brought the Housing Trust Fund {CUMULATIVE_COMPARISON.mihb.revenueLabel}, which needs no repayment.</p>
          </Callout>
        </div>

        <SubHead>MIN Undercuts the City&rsquo;s Transit-Oriented Communities Initiative</SubHead>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          Council passed the Transit-Oriented Communities bills in June 2026. They give projects near 13
          Market-Frankford Line stations a 30% floor-area bonus, except inside MIN. MIN has its own, higher limit, and a
          project gets it only by renting 20% of its homes at 40% of area median income.
        </p>
        <StatTiles
          tiles={[
            { big: `${Math.round((TOC_GATE.behind / TOC_GATE.allowed) * 100)}%`, red: true, label: "of the homes allowed near the 13 stations are inside MIN", sub: `${TOC_GATE.behind.toLocaleString("en-US")} of ${TOC_GATE.allowed.toLocaleString("en-US")} homes on underused lots` },
            { big: `${Math.round((TOC_GATE.overlayParcelsInMin / TOC_GATE.overlayParcels) * 100)}%`, red: true, label: "of the parcels in the transit overlay are inside MIN", sub: `${TOC_GATE.overlayParcelsInMin.toLocaleString("en-US")} of ${TOC_GATE.overlayParcels.toLocaleString("en-US")} parcels` },
            { big: "100%", red: true, label: "at 46th Street; 98% at 52nd Street", sub: "Spring Garden 0%, Erie-Torresdale 15%" },
            { big: `${Math.round((TOC_GATE.allStationsBehind / TOC_GATE.allStationsAllowed) * 100)}%`, label: "across all 98 rail stations", sub: `${TOC_GATE.allStationsBehind.toLocaleString("en-US")} of ${TOC_GATE.allStationsAllowed.toLocaleString("en-US")} homes` },
          ]}
        />
        <div className="mt-8">
          <TocGateChart />
        </div>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mt-6 mb-4">
          MIN covers the West Philadelphia stations and the Kensington stations near Frankford. In District 3, 93% of the
          homes allowed near rail are inside MIN. Spring Garden is outside MIN and gets the full bonus.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          The CMX-1 reform bill (260516) is mostly outside MIN: 4% of CMX-1 parcels are inside the overlay.
        </p>
        <Note>
          The figures count homes zoning allows on underused lots, not homes lost or homes that will be built. An
          underused lot uses less than a third of what zoning allows and is under 20,000 square feet. Inside MIN, the 50%
          unit bonus is counted as zero, since those homes would carry the same affordability requirement. The overall
          drop in building shown above is not assigned to the transit zones.
        </Note>
      </PageSection>

      {/* 6 — CLOSE */}
      <PageSection id="close" background="cream" kicker="Conclusion" heading="Recommendations">
        <p className="font-(family-name:--font-display) text-[26px] md:text-[32px] leading-tight text-min-red mb-5">Fund it, or repeal it.</p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          MIN has no public money behind it. The market-rate homes in the same building carry the cost of the
          affordable ones, so their renters pay for it. Where rents cannot cover that cost, the building is not built.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          Whether or not MIN is what slowed private building, it has produced almost nothing. Leaving it unchanged
          buys neither housing nor affordability.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          The City can pay for the affordable units or drop the requirement. The evidence does not support treating
          the mandate as free, or waiting to see.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          Portland shows what happens when a city pays. Its 2017 mandate came with only a modest property tax break.
          The share of projects built just under the 20-home threshold doubled to almost half. The City and Multnomah
          County expanded the ten-year property tax exemption in 2024, and that share returned to normal. Sightline
          reports that the underfunded program likely slowed building from 2017 to 2024. It does not report that
          building has since recovered.
        </p>
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          In March 2026 Oregon passed SB 1521 (Senate 21&ndash;6, House 32&ndash;21). It requires inclusionary
          mandates in the Portland area to be fully offset. Supporters included the Community Alliance of Tenants and
          the Portland Metro Chamber. Portland City Councilor Mitch Green, who is affiliated with the Democratic
          Socialists of America, also backed it. Green said unfunded programs produce &ldquo;19 units instead of
          20.&rdquo; Sightline Institute:{" "}
          <a href="https://www.sightline.org/2025/11/25/portlands-inclusionary-zoning-program-is-finally-performing-new-data-suggests/" className="underline" target="_blank" rel="noopener noreferrer">Portland&rsquo;s program is performing</a>
          {" "}and{" "}
          <a href="https://www.sightline.org/2026/03/05/oregons-new-path-to-inclusionary-housing-fully-funded-and-flexible/" className="underline" target="_blank" rel="noopener noreferrer">Oregon&rsquo;s new path</a>.
        </p>
        <IzProgramsTable />
        <p className="text-[16px] leading-relaxed text-bpn-ink max-w-[68ch] mb-4">
          Renting a new 2-bedroom at MIN&rsquo;s 40% of area median income instead of at market takes roughly{" "}
          <strong>{usd(subsidy2br40)} a month</strong> ({usd(subsidy2br40 * 12)} a year) in subsidy in the average MIN
          neighborhood. The calculator above gives the figure for each unit size and depth of affordability.
        </p>
        <Callout variant="info" title="Other states pay for it">
          <p>
            Florida requires cities and counties with inclusionary rules to fully offset their cost to developers. Oregon&rsquo;s
            SB 1521 (March 2026) bars cities and counties in the Portland region, other than Portland, from enforcing
            them without offsetting the cost, starting in 2028. Portland has offset its program with tax exemptions
            since 2024.
          </p>
        </Callout>
        <h3 className="font-(family-name:--font-display) text-[22px] text-bpn-ink mt-8 mb-4">What we recommend</h3>
        <div className="max-w-[68ch]">
          <RecommendationsList text="text-[16px]" />
        </div>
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
