"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { SubsidyDial } from "@/components/SubsidyDial";
import { RentGapChart } from "@/components/RentGapChart";
import { ProductionDeclineChart } from "@/components/ProductionDeclineChart";
import { DID, UNIT_LOSS, UNIT_PRODUCTION, MIN_PIPELINE, INSIDE_MIN_BUILT } from "@/data/min-stats";
import { MIH_2025_REPORT, CUMULATIVE_COMPARISON } from "@/data/mihb-stats";
import { RENT_GAP_ZIPS, MIN_RENTS } from "@/data/rent-gap";
import districtBreakout from "@/data/generated/district-breakout.json";

const fmt = (n: number) => n.toLocaleString();
const usd = (n: number) => `$${Math.round(n).toLocaleString()}`;

// Q5 — Mayor Parker's H.O.M.E. Initiative (phila.gov, Mar 2025 / Mar 2026)
const HOME = { total: "$2 billion", homes: "30,000", newUnits: "13,500", bond: "$800 million" };

// Close — subsidy per unit to reach each affordability level (avg MIN 2BR, RENT_GAP_ZIPS)
const avgMarket2br = Math.round(
  RENT_GAP_ZIPS.reduce((s, z) => s + (z.market_2br_est ?? 0), 0) / RENT_GAP_ZIPS.length,
);
const closeRows = [40, 50, 60, 80].map((L) => {
  const rent = Math.round((MIN_RENTS.br2 * L) / 40);
  return { L, rent, sub: Math.max(avgMarket2br - rent, 0) };
});

const HeroStat = ({ value, label, red = true }: { value: string; label: string; red?: boolean }) => (
  <div className="bg-white/10 rounded-xl p-4">
    <div className={`font-(family-name:--font-display) font-black text-3xl md:text-4xl ${red ? "text-min-red" : "text-white"}`}>
      {value}
    </div>
    <div className="text-xs text-gray-400 mt-1">{label}</div>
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
      <section id="top" className="bg-bpn-dark text-white py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-sm uppercase tracking-widest text-gray-400 mb-4">
            Build Philly Now &middot; August 2026
          </p>
          <h1 className="font-(family-name:--font-display) text-4xl md:text-6xl font-black leading-tight mb-6">
            The Mixed-Income Neighborhoods Overlay
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-10">
            MIN was meant to produce affordable housing through private development. In four years it has
            produced {UNIT_LOSS.affordableUnitsProduced} affordable units. Over the same period, against a
            market-matched control, an estimated {UNIT_LOSS.deterredTotalRange.label} fewer homes were built
            inside the overlay. The record, in five questions.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <HeroStat value={String(UNIT_LOSS.affordableUnitsProduced)} label="affordable units produced, four years" red={false} />
            <HeroStat value={UNIT_LOSS.headlineLabel} label="housing units deterred" />
            <HeroStat value="$0" label="to the Housing Trust Fund" />
            <HeroStat value={`−${UNIT_PRODUCTION.inside.declinePct}%`} label="housing production inside MIN" />
          </div>
        </div>
      </section>

      {/* 1 — Q1 */}
      <PageSection id="q1" heading="1. Is MIN producing affordable housing?">
        <p className="text-gray-700 mb-4">
          Since taking effect in July 2022, MIN has produced{" "}
          <strong>{MIN_PIPELINE.delivered.affordableUnits} affordable units</strong> across{" "}
          {MIN_PIPELINE.delivered.projects} completed developments, per the City&rsquo;s 2025 Mixed Income
          Housing Program Report. Of the {MIH_2025_REPORT.affordableSince2017} affordable units the whole
          mixed-income program (voluntary bonus included) has created citywide since 2017, MIN accounts for{" "}
          {MIH_2025_REPORT.minAffordable}. Its last completion was {INSIDE_MIN_BUILT.lastCompletion}, a year
          ago; none has finished since.
        </p>
        <Callout variant="info" title="The pipeline is not yet housing">
          <p>
            The City&rsquo;s 2025 report lists {MIN_PIPELINE.cityPipeline2025.projects} more MIN developments
            in the pipeline, holding {MIN_PIPELINE.cityPipeline2025.affordableUnits} affordable units. None is
            built. Approved units are not occupied units.
          </p>
        </Callout>
        <p className="text-gray-600 mt-6">
          The larger question is how much housing it prevented.
        </p>
      </PageSection>

      {/* 2 — Q2 */}
      <PageSection id="q2" background="cream" heading="2. Is it costing us housing overall?">
        <p className="text-gray-700 mb-6">
          Development inside the overlay fell by more than it did in the rest of the same two council districts.
          Housing production from large projects dropped <strong>{UNIT_PRODUCTION.inside.declinePct}%</strong>,
          from about {fmt(UNIT_PRODUCTION.inside.preRate)} units a year to {fmt(UNIT_PRODUCTION.inside.postRate)}.
          New construction of 10+ unit buildings fell from {DID.newConstruction.insidePreRate} permits a year to{" "}
          {DID.newConstruction.insidePostRate}. That within-district gap overstates MIN&rsquo;s effect, because the
          parcels left outside the overlay sit in weaker markets. Against a separate control matched on market
          strength, the estimated housing deterred is about {UNIT_LOSS.newConstructionLabel.replace("~", "")}{" "}
          new-construction homes, or <strong>{UNIT_LOSS.deterredTotalRange.label} units</strong> counting conversions.
        </p>

        <div className="mb-3">
          <ProductionDeclineChart />
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Each bar is annual production after MIN as a share of that area&rsquo;s own pre-MIN rate. Inside the overlay
          it fell to <strong>{Math.round(100 - UNIT_PRODUCTION.inside.declinePct)}%</strong>{" "}
          ({fmt(UNIT_PRODUCTION.inside.preRate)} → {fmt(UNIT_PRODUCTION.inside.postRate)} units/yr); in the rest of
          Districts 3 and 7 only to {Math.round(100 - UNIT_PRODUCTION.outside.declinePct)}%{" "}
          ({fmt(UNIT_PRODUCTION.outside.preRate)} → {fmt(UNIT_PRODUCTION.outside.postRate)}). This within-district
          comparison is an upper bound on MIN&rsquo;s effect. The matched-control estimate above is lower.
        </p>

        <h3 className="font-(family-name:--font-display) text-lg font-black mb-3">
          By council district
        </h3>
        <DataTable
          caption="Large projects (10+ units), permitted units per year, before and after July 18, 2022"
          headers={["District", "Area", "Before", "After", "Change", "Change excl. rush"]}
          rows={(["3", "7"] as const).flatMap((d) =>
            (["inside", "outside"] as const).map((area) => {
              const x = districtBreakout.districts[d][area];
              return [
                `District ${d}`,
                area === "inside" ? "Inside MIN" : "Outside MIN",
                `${fmt(x.preRate)}/yr`,
                `${fmt(x.postRate)}/yr`,
                `−${Math.abs(Math.round(x.changePct))}%`,
                `−${Math.abs(Math.round(x.changePctExRush))}%`,
              ];
            }),
          )}
        />
        <p className="text-sm text-gray-500 mt-3 mb-6">
          MIN covers parts of Council Districts 3 and 7. Under the current council map, about 1,340 of its roughly
          38,500 parcels sit in District 4 and about 260 in District 8; the permit data here covers Districts 3 and 7
          only. The split by district depends on how the pre-MIN
          entitlement rush (Q4 2021 and Q1 2022) is treated, and only a handful of projects sit outside the overlay
          in each district after July 2022. Read it as a direction, not a precise rate.
        </p>

        <Callout variant="warning" title="Roughly as much deterred as built">
          <p>
            Inside the overlay since July 2022, large projects account for <strong>{fmt(INSIDE_MIN_BUILT.unitsPermitted)} units
            permitted</strong> and <strong>{fmt(INSIDE_MIN_BUILT.unitsCompleted)} completed</strong>. The estimated
            {" "}{UNIT_LOSS.deterredTotalRange.label} deterred is of the same order as what was actually built.
          </p>
        </Callout>
        <p className="text-gray-600 mt-6">
          This might be acceptable if a mandate were the only way to obtain affordability from private development.
          It is not.
        </p>
      </PageSection>

      {/* 3 — Q3 */}
      <PageSection id="q3" heading="3. Is the mandate necessary, and can it work on its own?">
        <p className="text-gray-700 mb-4">
          Most affordable units built inside the overlay come from subsidy, not the mandate. Since July 2022,
          large projects inside MIN account for{" "}
          <strong>{INSIDE_MIN_BUILT.affordableSubsidized} affordable units from subsidized developments</strong>{" "}
          (LIHTC or public housing) and <strong>{INSIDE_MIN_BUILT.affordableMandate} from MIN&rsquo;s requirement</strong>.
          Affordable housing in Philadelphia comes mainly through LIHTC, vouchers, and the voluntary bonus.
        </p>
        <p className="text-gray-700 mb-6">
          The MIN units that do get built typically rely on a housing voucher. HUD&rsquo;s voucher payment standard
          exceeds MIN&rsquo;s 40%-AMI rent cap in every ZIP the overlay covers.
        </p>

        <RentGapChart />

        <p className="text-gray-700 mb-6">
          Without a voucher, an unfunded mandate can pay for the affordable units only out of the market-rate units
          in the same building. That cross-subsidy works only where rents clear a break-even set by development cost.
          The dial below shows where each MIN neighborhood lands, for any mandate you set.
        </p>
        <SubsidyDial />
        <p className="text-gray-600 mt-6">
          If the goal is affordable units from private development, the City already runs a program that does more.
        </p>
      </PageSection>

      {/* 4 — Q4 */}
      <PageSection id="q4" background="cream" heading="4. How does it compare with the voluntary bonus?">
        <p className="text-gray-700 mb-6">
          Philadelphia runs two programs for this: the voluntary Mixed Income Housing Bonus and the mandatory MIN
          overlay. The voluntary one has produced more.
        </p>
        <DataTable
          headers={["", "MIHB — voluntary bonus", "MIN — mandate"]}
          rows={[
            ["Affordable units built, since 2017", fmt(CUMULATIVE_COMPARISON.mihb.affordableCreated), fmt(CUMULATIVE_COMPARISON.min.affordableDelivered)],
            ["Contributed to the Housing Trust Fund", CUMULATIVE_COMPARISON.mihb.revenueLabel, CUMULATIVE_COMPARISON.min.revenueLabel],
            ["Mechanism", "Incentivizes added density", "20% at 40% AMI required, no subsidy"],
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
          The comparison matters now, because MIN&rsquo;s record bears on the City&rsquo;s largest housing commitment.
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
            <p>The {UNIT_LOSS.deterredTotalRange.label} units deterred equal about 9% of the {HOME.newUnits}-unit new-construction target, from two council districts.</p>
          </Callout>
          <Callout variant="warning" title="Money">
            <p>The plan borrows an {HOME.bond} bond to fund affordable housing. MIN&rsquo;s narrow fee-in-lieu option has raised {CUMULATIVE_COMPARISON.min.revenueLabel} since 2022, against MIHB&rsquo;s {CUMULATIVE_COMPARISON.mihb.revenueLabel} &mdash; trust-fund revenue that costs nothing to borrow.</p>
          </Callout>
          <Callout variant="warning" title="Transit">
            <p>Inside the overlay, the larger buildings the zoning code allows near transit (Table 14-533-4) come only with the 20% requirement. Transit-oriented zoning adds homes there only where a project can carry the mandate.</p>
          </Callout>
        </div>
        <p className="text-gray-600 mt-6">
          The record points to one conclusion.
        </p>
      </PageSection>

      {/* 6 — CLOSE */}
      <PageSection id="close" background="cream" heading="Fund it, or repeal it.">
        <p className="text-gray-700 mb-4">
          An unfunded mandate has no budget. It hands the cost of the affordable units to the developer and hopes the
          market absorbs it; where it doesn&rsquo;t, the units go unbuilt. Two responses fit the evidence, and this
          analysis favors neither: fund the affordability, or drop the requirement. The one the evidence rejects is
          treating the mandate as free.
        </p>
        <p className="text-gray-700 mb-4">
          That cost is estimable. Renting a 2-bedroom at each affordability level instead of at market takes roughly
          this monthly subsidy in the average MIN neighborhood.
        </p>
        <DataTable
          caption="Monthly subsidy per affordable 2-bedroom, by depth of affordability (average MIN neighborhood)"
          headers={["Affordability level", "Allowed rent", "Subsidy per unit / mo", "Per unit / yr"]}
          rows={closeRows.map((r) => [
            `${r.L}% AMI${r.L === 40 ? " (MIN's requirement)" : ""}`,
            usd(r.rent),
            r.sub > 0 ? usd(r.sub) : "about $0",
            r.sub > 0 ? usd(r.sub * 12) : "about $0",
          ])}
        />
        <p className="text-sm text-gray-500 mt-2 mb-6">
          MIN sets its requirement at the deepest level, 40% of AMI, unfunded. Shallower requirements cost far less; by
          60% of AMI, much of the overlay&rsquo;s market rents already meet the cap.
        </p>
        <Callout variant="info" title="Other jurisdictions have addressed this">
          <p>
            Oregon has made unfunded inclusionary zoning unlawful; Florida requires localities to offset its full cost.
            The shared principle: affordable units are a public good, and should be paid for publicly rather than
            mandated for free.
          </p>
        </Callout>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link href="/memo/" className="px-5 py-2.5 bg-bpn-dark text-white rounded-lg text-sm font-medium hover:bg-gray-800">
            Read the full memo
          </Link>
          <Link href="/data/" className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-white">
            Data and methodology
          </Link>
        </div>
      </PageSection>
    </>
  );
}
