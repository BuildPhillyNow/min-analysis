"use client";

import { PageSection } from "@/components/layout/PageSection";
import { DataTable } from "@/components/ui/DataTable";
import { DID, UNIT_LOSS, UNIT_PRODUCTION, MIN_PIPELINE } from "@/data/min-stats";
import { MIHB_CUMULATIVE, CUMULATIVE_COMPARISON, LOST_REVENUE } from "@/data/mihb-stats";
import { OREGON_SB1521, POLICY_COMPARISON } from "@/data/peer-cities";
import quarterlyData from "@/data/generated/quarterly-permits.json";
import districtBreakout from "@/data/generated/district-breakout.json";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
  BarChart,
  Bar,
} from "recharts";

const fmt = (n: number) => n.toLocaleString();

const chartData = quarterlyData.map((d) => ({
  ...d,
  label: `${d.quarter.slice(0, 4)} ${d.quarter.slice(4)}`,
}));

const D3 = districtBreakout.districts["3"];
const D7 = districtBreakout.districts["7"];
const pctStr = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(Math.round(n))}%`;
const districtRows = (["3", "7"] as const).flatMap((d) =>
  (["inside", "outside"] as const).map((area) => {
    const x = districtBreakout.districts[d][area];
    return [
      `District ${d}`,
      area === "inside" ? "Inside MIN" : "Outside MIN",
      `${fmt(x.preRate)}/yr`,
      `${fmt(x.postRate)}/yr`,
      pctStr(x.changePct),
      pctStr(x.changePctExRush),
      `${x.preProjects} → ${x.postProjects}`,
    ];
  }),
);

const minIdx = chartData.findIndex((d) => d.quarter === "2022Q3");
const rushStart = chartData.findIndex((d) => d.quarter === "2021Q4");
const rushEnd = chartData.findIndex((d) => d.quarter === "2022Q1");

export default function MemoPage() {
  return (
    <>
      {/* Memo Header */}
      <div className="bg-white border-b-4 border-bpn-green">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-6">
            <img src="/images/bpn-icon-green.png" alt="BPN" className="h-10" />
            <span className="font-(family-name:--font-display) font-bold text-lg text-gray-800">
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
            <span>March 2026, revised November 2026</span>
            <span className="font-bold">RE:</span>
            <span>
              The Mixed-Income Neighborhoods Overlay: A Parcel-Level Impact
              Analysis and Recommendations for Reform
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
            Philadelphia&rsquo;s Mixed-Income Neighborhoods (MIN) overlay imposed a
            20% affordable housing requirement at 40% of Area Median Income (AMI),
            with no public subsidy,
            on residential developments of 10 or more units in portions of Council
            Districts 3 and 7. It took effect July 18, 2022. Under the current council
            district map, about 1,340 of the overlay&rsquo;s roughly 38,500 parcels sit in
            District 4 and about 260 in District 8.
          </p>
          <p className="text-gray-700 mb-3">
            This analysis examines {fmt(DID.totalPermits)} building permits (January
            2019 – December 2025) using a difference-in-differences design that
            compares development inside the MIN overlay to development outside MIN
            but within the same council districts. The sections below report both the
            raw within-district gap and the lower matched-control estimate.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-6">
            <div className="bg-min-red-light rounded-lg p-3 text-center border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">
                −{DID.newConstruction.didEffect}
              </div>
              <div className="text-xs text-gray-600">pp new-construction gap inside MIN vs. surrounding districts (raw within-district)</div>
            </div>
            <div className="bg-min-red-light rounded-lg p-3 text-center border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">
                {UNIT_LOSS.headlineLabel}
              </div>
              <div className="text-xs text-gray-600">housing units deterred (matched control, incl. conversions)</div>
            </div>
            <div className="bg-min-red-light rounded-lg p-3 text-center border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">
                {UNIT_LOSS.affordableUnitsLostLabel}
              </div>
              <div className="text-xs text-gray-600">affordable units lost (20% set-aside)</div>
            </div>
            <div className="bg-gray-100 rounded-lg p-3 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl">
                {UNIT_LOSS.affordableUnitsProduced}
              </div>
              <div className="text-xs text-gray-600">affordable units delivered</div>
            </div>
          </div>

          <p className="text-gray-700">
            Near transit, the larger buildings the zoning code allows inside MIN come
            only with the 20% requirement, so transit-oriented zoning adds homes there
            only where a project can carry the mandate. Meanwhile, the city&rsquo;s voluntary Mixed Income Housing Bonus
            (MIHB) has built {MIHB_CUMULATIVE.totalAffordableCreated} affordable
            units and {MIHB_CUMULATIVE.contributionsLabel} in Housing
            Trust Fund revenue using the incentive-based approach MIN rejected.
            Portland, Oregon faced the same problems, reformed its program with full
            public funding, and saw construction restart. Oregon has since made
            unfunded inclusionary zoning illegal.
          </p>
        </div>
      </PageSection>

      {/* Section 1: The Core Finding */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            1. The Core Finding: New Construction Fell {DID.newConstruction.insideDeclinePct}% Inside MIN
          </h2>

          <DataTable
            caption="New construction permits with ≥10 confirmed units, annualized"
            headers={["", "Pre-MIN", "Post-MIN", "Change"]}
            rows={[
              ["Inside MIN", `${DID.newConstruction.insidePreRate}/yr`, `${DID.newConstruction.insidePostRate}/yr`, `−${DID.newConstruction.insideDeclinePct}%`],
              ["Outside MIN (within-district)", `${DID.newConstruction.outsidePreRate}/yr`, `${DID.newConstruction.outsidePostRate}/yr`, `−${DID.newConstruction.outsideDeclinePct}%`],
              ["Within-district gap (upper bound)", "", "", `−${DID.newConstruction.didEffect} percentage points`],
            ]}
          />
          <p className="text-sm text-gray-600 mt-3">
            That within-district gap compares MIN&rsquo;s strong-market submarkets to the
            weaker-market parcels left outside it, so it overstates MIN&rsquo;s effect.
            Against a control matched on market strength, MIN&rsquo;s isolated effect is{" "}
            {UNIT_LOSS.matchedControlDid.label} — about {UNIT_LOSS.newConstructionLabel} deterred
            new-construction units, and roughly {UNIT_LOSS.headlineLabel} when conversions count.
          </p>

          <p className="text-sm text-gray-600 mt-3 mb-4">
            The {DID.newConstruction.outsideDeclinePct}% decline outside MIN reflects
            market-wide headwinds and the weaker markets left outside the overlay. The
            additional {DID.newConstruction.didEffect} points inside MIN are an upper
            bound on the policy&rsquo;s effect, not the estimate.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-black mt-8 mb-3">
            By council district
          </h3>
          <DataTable
            caption="Large projects (10+ units), permitted units per year, before and after July 18, 2022"
            headers={["District", "Area", "Before", "After", "Change", "Change excl. rush", "Projects (before → after)"]}
            rows={districtRows}
          />
          <p className="text-sm text-gray-600 mt-3">
            MIN covers parts of Council Districts 3 (Gauthier) and 7 (Lozada). The split by district
            depends on how the pre-MIN entitlement rush (Q4 2021 and Q1 2022) is treated. With the rush
            included, District 3 units inside the overlay fell {pctStr(D3.inside.changePct).slice(1)} against{" "}
            {pctStr(D3.outside.changePct).slice(1)} outside, and District 7 fell{" "}
            {pctStr(D7.inside.changePct).slice(1)} against {pctStr(D7.outside.changePct).slice(1)}. Excluding the
            rush, District 3 fell {pctStr(D3.inside.changePctExRush).slice(1)} against{" "}
            {pctStr(D3.outside.changePctExRush).slice(1)}, and District 7 fell{" "}
            {pctStr(D7.inside.changePctExRush).slice(1)} against {pctStr(D7.outside.changePctExRush).slice(1)}.
            Only {D7.outside.postProjects} to {D3.outside.postProjects} projects sit outside the overlay in each
            district after July 2022, so read the split as a direction, not a precise rate.
          </p>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-sm font-semibold text-gray-700 mb-2">
              Large Permits (10+ units) by Quarter — Inside vs. Outside MIN
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={3} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} formatter={(v) => v === "largeInside" ? "Inside MIN" : "Outside MIN"} />
                {rushStart >= 0 && rushEnd >= 0 && (
                  <ReferenceArea x1={chartData[rushStart]?.label} x2={chartData[rushEnd]?.label} fill="#fef3c7" fillOpacity={0.5} />
                )}
                {minIdx >= 0 && (
                  <ReferenceLine x={chartData[minIdx]?.label} stroke="#c0392b" strokeWidth={2} strokeDasharray="5 5" label={{ value: "MIN", position: "top", fontSize: 10, fill: "#c0392b" }} />
                )}
                <Line type="monotone" dataKey="largeInside" stroke="#c0392b" strokeWidth={2} dot={{ r: 2 }} name="largeInside" />
                <Line type="monotone" dataKey="largeOutside" stroke="#3b82f6" strokeWidth={2} dot={{ r: 2 }} name="largeOutside" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </PageSection>

      {/* Section 2: Unit Loss */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            2. Estimated Housing Units Lost
          </h2>
          <p className="text-gray-700 mb-4">
            Builders filed {UNIT_LOSS.lostPermits} fewer large permits inside MIN than
            a flat (0% growth) pre-MIN rate predicts. Multiplying that by average
            project size gives a within-district estimate. The table shows it for
            transparency, but the matched estimate replaces it: the within-district
            estimate compares MIN to the weaker-market parcels outside it, so it runs high.
          </p>

          <DataTable
            headers={["Estimator", "Avg Units/Permit", "Lost Units", "Lost Affordable (20%)"]}
            rows={[
              [UNIT_LOSS.estimators.mean.label, UNIT_LOSS.estimators.mean.avgUnits.toFixed(1), fmt(UNIT_LOSS.estimators.mean.lostUnits), fmt(Math.round(UNIT_LOSS.estimators.mean.lostUnits * 0.2))],
              [UNIT_LOSS.estimators.trimmedMean.label, UNIT_LOSS.estimators.trimmedMean.avgUnits.toFixed(1), fmt(UNIT_LOSS.estimators.trimmedMean.lostUnits), fmt(Math.round(UNIT_LOSS.estimators.trimmedMean.lostUnits * 0.2))],
              [UNIT_LOSS.estimators.median.label, UNIT_LOSS.estimators.median.avgUnits.toFixed(1), fmt(UNIT_LOSS.estimators.median.lostUnits), fmt(Math.round(UNIT_LOSS.estimators.median.lostUnits * 0.2))],
            ]}
          />
          <p className="text-xs text-gray-500 mt-2">
            The headline estimate uses a market-matched control: MIN deterred about{" "}
            <strong>{UNIT_LOSS.headlineLabel} housing units</strong> ({UNIT_LOSS.deterredTotalRange.label}
            counting conversions). The stable new-construction core is {UNIT_LOSS.newConstructionLabel}.
            Both sit below the within-district figures above.
          </p>
        </div>
      </PageSection>

      {/* Section 3: Permits by zoning district */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            3. Large Permits Inside MIN by Zoning District
          </h2>
          <p className="text-gray-700 mb-4">
            The table counts large permits and their units inside MIN before and
            after the overlay took effect, by zoning district. These are raw counts,
            not estimates of MIN&rsquo;s effect: they do not adjust for the market-wide
            slowdown.
          </p>
          <DataTable
            caption="Large permits inside MIN by zoning category"
            headers={["Zone", "Pre", "Post", "Change", "Pre Units", "Post Units"]}
            rows={[
              ["CMX-5", "3", "0", "−100%", "886", "0"],
              ["CMX-2.5", "19", "3", "−82%", "853", "68"],
              ["CMX-3", "8", "2", "−72%", "539", "70"],
              ["IRMX", "15", "5", "−63%", "1,026", "346"],
              ["CMX-4", "10", "4", "−55%", "1,303", "1,059"],
              ["CMX-2", "22", "7", "−65%", "538", "154"],
              ["RM-1", "22", "20", "+1%", "660", "599"],
            ]}
          />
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
              ["Effect on production", "Incentivizes density", "Deters construction"],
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
            waiver, and its 2025 report lists no MIN payment. If the
            ~{fmt(LOST_REVENUE.lostUnits)} deterred units had instead been built under
            MIHB, the city would have collected an estimated{" "}
            {LOST_REVENUE.estimatedLostRevenueLabel} for the Housing Trust Fund —
            enough for ~{fmt(LOST_REVENUE.householdsHelped)} Basic Systems Repair
            grants for low-income homeowners.
          </p>
        </div>
      </PageSection>

      {/* Section 5: MIN Pipeline */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            5. MIN&rsquo;s Pipeline: Mostly Paper
          </h2>
          <DataTable
            headers={["Status", "Projects", "Total Units", "Affordable"]}
            rows={[
              ["Delivered (CO)", String(MIN_PIPELINE.delivered.projects), fmt(MIN_PIPELINE.delivered.totalUnits), fmt(MIN_PIPELINE.delivered.affordableUnits)],
              ["Under construction", String(MIN_PIPELINE.underConstruction.projects), fmt(MIN_PIPELINE.underConstruction.totalUnits), fmt(MIN_PIPELINE.underConstruction.affordableUnits)],
              ["Expired ZP", String(MIN_PIPELINE.zoningOnly.expired.projects), fmt(MIN_PIPELINE.zoningOnly.expired.totalUnits), fmt(MIN_PIPELINE.zoningOnly.expired.affordableUnits)],
              ["Stalled (18+ mo)", String(MIN_PIPELINE.zoningOnly.stalled.projects), fmt(MIN_PIPELINE.zoningOnly.stalled.totalUnits), fmt(MIN_PIPELINE.zoningOnly.stalled.affordableUnits)],
              ["Recent ZP", String(MIN_PIPELINE.zoningOnly.recent.projects), fmt(MIN_PIPELINE.zoningOnly.recent.totalUnits), fmt(MIN_PIPELINE.zoningOnly.recent.affordableUnits)],
            ]}
          />
          <p className="text-xs text-gray-500 mt-2">
            3 zoning permits have expired. Average time since ZP for paper-only
            projects: {MIN_PIPELINE.zoningOnly.avgMonthsSinceZP} months. None of
            the 18 projects are subsidized/LIHTC — all private market.
          </p>
        </div>
      </PageSection>

      {/* Section 6: TOC Impact */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            6. MIN and Transit-Oriented Zoning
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
            estimate for transit zones. The MIN-wide estimate in section 2 stands.
          </p>
        </div>
      </PageSection>

      {/* Section 7: Peer Cities */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            7. Other Cities Found a Better Way
          </h2>
          <p className="text-gray-700 mb-4">
            Portland enacted an unfunded IZ mandate in 2017. Permits fell 40%.
            Threshold gaming doubled. In 2024, Portland and Multnomah County fully
            funded the program (~$220K/unit subsidy). Gaming returned to normal.
            Construction restarted. On March 4, 2026, Oregon passed SB 1521 making
            unfunded IZ illegal statewide. Philadelphia&rsquo;s MIN — 20% at 40%
            AMI with no subsidy — would not survive that standard.
          </p>
        </div>
      </PageSection>

      {/* Section 8: Recommendations */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-xl font-black mb-4">
            8. Recommendations
          </h2>
          <div className="space-y-4">
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">1.</span>
              <div>
                <strong>Fund the gap.</strong> Close the $175K–$225K per-unit gap
                between market and affordable rents using the Housing Trust Fund, tax abatement
                savings, and PILOT revenue — as Portland now does at ~$220K/unit.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">2.</span>
              <div>
                <strong>Adjust rates and ratios.</strong> Align set-aside percentages
                and AMI targets with what the market can deliver given available
                funding. Portland offers 10% at 60% AMI or 20% at 80% AMI.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">3.</span>
              <div>
                <strong>Broaden the fee-in-lieu waiver.</strong>{" "}
                MIN&rsquo;s buyout reaches only the last 5 of its 20 points and needs a
                discretionary waiver; it has raised {CUMULATIVE_COMPARISON.min.revenueLabel}{" "}
                since 2022. Widening it &mdash; or pairing the mandate with subsidy &mdash;
                would let projects that cannot carry 20% at 40% AMI contribute to the
                Housing Trust Fund instead of not building at all.
              </div>
            </div>
            <div className="flex gap-3">
              <span className="font-(family-name:--font-display) font-black text-xl text-bpn-green">4.</span>
              <div>
                <strong>Require calibration studies.</strong> Review the program every
                two years against construction costs and market rents, as Oregon now requires.
              </div>
            </div>
          </div>
        </div>
      </PageSection>

      {/* Closing */}
      <PageSection background="cream">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-gray-700 text-lg">
            Mixed-income neighborhoods are a sound goal, and the mechanism needs to
            change. Portland funded its program and construction restarted. Oregon
            then barred the unfunded version. Philadelphia can follow either step.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <a href="/#q2" className="px-4 py-2 bg-bpn-dark text-white rounded text-sm font-medium hover:bg-gray-800">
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
