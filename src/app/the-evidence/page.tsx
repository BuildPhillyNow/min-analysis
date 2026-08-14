"use client";

import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import {
  DID,
  UNIT_LOSS,
  UNIT_PRODUCTION,
  BY_DISTRICT,
  HOT_SUBMARKET,
  DEVELOPER_ACTIVITY,
  PARCEL_SHIFT,
  ZONING_COLLAPSE,
  THRESHOLD_GAMING,
  AA_SHIFT,
} from "@/data/min-stats";
import { TIMELINE_EVENTS } from "@/data/timeline";
import quarterlyData from "@/data/generated/quarterly-permits.json";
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
} from "recharts";

const fmt = (n: number) => n.toLocaleString();

const quarterLabel = (q: string) => {
  const year = q.slice(0, 4);
  const qn = q.slice(4); // "Q1", "Q2", etc.
  return `${year} ${qn}`;
};

const chartData = quarterlyData.map((d) => ({
  ...d,
  label: quarterLabel(d.quarter),
}));

const minEffectiveIdx = chartData.findIndex((d) => d.quarter === "2022Q3");
const rushStartIdx = chartData.findIndex((d) => d.quarter === "2021Q4");
const rushEndIdx = chartData.findIndex((d) => d.quarter === "2022Q1");

export default function TheEvidencePage() {
  return (
    <>
      <PageHero
        title="The Evidence"
        subtitle={`${DID.totalPermits.toLocaleString()} building permits analyzed. ${DID.prePeriodYears} years before MIN, ${DID.postPeriodYears} years after. A ${DID.newConstruction.didEffect}-point collapse in new housing construction that can't be explained by the market alone.`}
      />

      {/* Methodology */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Difference-in-Differences Design
          </h2>
          <p className="text-gray-700 mb-4">
            This analysis compares building permits <strong>inside</strong> the MIN
            overlay to permits <strong>outside</strong> MIN but within the same
            council districts (CD3 and CD7). This within-district design controls for
            neighborhood-level trends, political attention, demographics, and market
            cycles. The only systematic difference between the two groups is MIN
            exposure.
          </p>
          <p className="text-gray-700 mb-6">
            Because the pre-MIN period ({DID.prePeriodYears} years) and post-MIN
            period ({DID.postPeriodYears} years) differ slightly in length,
            annualized rates provide a fairer comparison than raw counts. Only
            permits with confirmed unit counts of 10 or more are included — these
            are the projects MIN legally regulates.
          </p>

          <DataTable
            caption="New construction permits with ≥10 confirmed units, annualized"
            headers={["", "Pre-MIN", "Post-MIN", "Change"]}
            rows={[
              ["Inside MIN", `${DID.newConstruction.insidePreRate}/yr`, `${DID.newConstruction.insidePostRate}/yr`, `−${DID.newConstruction.insideDeclinePct}%`],
              ["Outside MIN (control)", `${DID.newConstruction.outsidePreRate}/yr`, `${DID.newConstruction.outsidePostRate}/yr`, `−${DID.newConstruction.outsideDeclinePct}%`],
              ["MIN effect (DiD)", "", "", `−${DID.newConstruction.didEffect} percentage points`],
            ]}
          />

          <DataTable
            caption="All permit types with ≥10 confirmed units (includes additions, alterations, conversions)"
            headers={["", "Pre-MIN", "Post-MIN", "Change"]}
            rows={[
              ["Inside MIN", `${DID.allTypes.insidePreRate}/yr`, `${DID.allTypes.insidePostRate}/yr`, `−${DID.allTypes.insideDeclinePct}%`],
              ["Outside MIN (control)", `${DID.allTypes.outsidePreRate}/yr`, `${DID.allTypes.outsidePostRate}/yr`, `−${DID.allTypes.outsideDeclinePct}%`],
              ["MIN effect (DiD)", "", "", `−${DID.allTypes.didEffect} percentage points`],
            ]}
          />

          <Callout variant="info" title="Why two tables?">
            <p>
              The first table (−{DID.newConstruction.didEffect} percentage points)isolates new
              ground-up construction — the strongest causal claim, since these
              projects face MIN&rsquo;s full economic burden. The second table
              (−{DID.allTypes.didEffect} percentage points)includes all permit types; the smaller
              effect reflects that addition/alteration projects actually increased
              slightly inside MIN, as some developers shifted to smaller conversions
              that stay below the 10-unit trigger. The{" "}
              {DID.newConstruction.outsideDeclinePct}% decline in the control group
              captures market-wide headwinds that affected all of Philadelphia — not
              just MIN zones.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Large Permits Chart */}
      <PageSection background="cream">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-2">
            Large Residential Permits Over Time
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Quarterly count of 10+ unit building permits, inside vs. outside the MIN
            overlay. Key policy events annotated.
          </p>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={2} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12 }}
                  formatter={(value: number, name: string) => [
                    value,
                    name === "largeInside" ? "Inside MIN" : "Outside MIN",
                  ]}
                  labelFormatter={(label) => `Quarter: ${label}`}
                />
                <Legend formatter={(value) => (value === "largeInside" ? "Inside MIN" : "Outside MIN")} />

                {rushStartIdx >= 0 && rushEndIdx >= 0 && (
                  <ReferenceArea
                    x1={chartData[rushStartIdx]?.label}
                    x2={chartData[rushEndIdx]?.label}
                    fill="#fef3c7"
                    fillOpacity={0.5}
                    label={{ value: "Abatement rush", fontSize: 10, fill: "#92400e" }}
                  />
                )}

                {minEffectiveIdx >= 0 && (
                  <ReferenceLine
                    x={chartData[minEffectiveIdx]?.label}
                    stroke="#c0392b"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    label={{ value: "MIN takes effect", position: "top", fontSize: 11, fill: "#c0392b" }}
                  />
                )}

                <Line type="monotone" dataKey="largeInside" stroke="#c0392b" strokeWidth={2.5} dot={{ r: 3 }} name="largeInside" />
                <Line type="monotone" dataKey="largeOutside" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} name="largeOutside" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 grid md:grid-cols-2 gap-3">
            {TIMELINE_EVENTS.map((evt) => (
              <div
                key={evt.quarter + evt.label}
                className={`rounded-lg p-3 text-sm border-l-4 ${
                  evt.type === "policy" ? "border-red-500 bg-red-50"
                    : evt.type === "expansion" ? "border-orange-500 bg-orange-50"
                    : "border-amber-500 bg-amber-50"
                }`}
              >
                <div className="font-semibold text-gray-800">{evt.quarter} — {evt.label}</div>
                <p className="text-gray-600 text-xs mt-1">{evt.description}</p>
              </div>
            ))}
          </div>
        </div>
      </PageSection>

      {/* Cumulative Units */}
      <PageSection>
        <div className="max-w-5xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-2">
            Cumulative Housing Units: The Widening Gap
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Running total of housing units from large projects (10+ units). The inside-MIN
            line flattens after the policy takes effect.
          </p>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={2} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip
                  contentStyle={{ fontSize: 12 }}
                  formatter={(value: number, name: string) => [fmt(value), name === "cumUnitsInside" ? "Inside MIN" : "Outside MIN"]}
                />
                <Legend formatter={(value) => (value === "cumUnitsInside" ? "Inside MIN" : "Outside MIN")} />
                {minEffectiveIdx >= 0 && (
                  <ReferenceLine x={chartData[minEffectiveIdx]?.label} stroke="#c0392b" strokeWidth={2} strokeDasharray="5 5" label={{ value: "MIN", position: "top", fontSize: 11, fill: "#c0392b" }} />
                )}
                <Line type="monotone" dataKey="cumUnitsInside" stroke="#c0392b" strokeWidth={2.5} dot={false} name="cumUnitsInside" />
                <Line type="monotone" dataKey="cumUnitsOutside" stroke="#3b82f6" strokeWidth={2.5} dot={false} name="cumUnitsOutside" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </PageSection>

      {/* Unit Loss Estimates */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            How Many Housing Units Were Lost?
          </h2>
          <p className="text-gray-700 mb-4">
            All methods use a <strong>0% growth counterfactual</strong> — flat continuation
            of the pre-MIN rate, with no assumed market growth. This is deliberately
            conservative.
          </p>

          <p className="text-gray-700 mb-4">
            {UNIT_LOSS.lostPermits} fewer large permits were filed inside MIN than
            expected under a flat (0% growth) continuation of the pre-MIN rate.
            Multiplying that shortfall by average project size gives a{" "}
            <strong>within-district</strong> estimate of the units lost. We show all three
            estimators below for transparency — but this method is superseded: it compares
            MIN to the other parcels in the same districts, which are the weaker-market
            leftovers, so it overstates the effect. That is why these numbers run high.
          </p>

          <DataTable
            caption={`Unit loss estimates: ${UNIT_LOSS.lostPermits} lost permits × average units per project`}
            headers={["Estimator", "Avg Units/Permit", "Estimated Lost Units", "Lost Affordable (20%)"]}
            rows={[
              [UNIT_LOSS.estimators.mean.label, UNIT_LOSS.estimators.mean.avgUnits.toFixed(1), fmt(UNIT_LOSS.estimators.mean.lostUnits), fmt(Math.round(UNIT_LOSS.estimators.mean.lostUnits * 0.2))],
              [UNIT_LOSS.estimators.trimmedMean.label, UNIT_LOSS.estimators.trimmedMean.avgUnits.toFixed(1), fmt(UNIT_LOSS.estimators.trimmedMean.lostUnits), fmt(Math.round(UNIT_LOSS.estimators.trimmedMean.lostUnits * 0.2))],
              [UNIT_LOSS.estimators.median.label, UNIT_LOSS.estimators.median.avgUnits.toFixed(1), fmt(UNIT_LOSS.estimators.median.lostUnits), fmt(Math.round(UNIT_LOSS.estimators.median.lostUnits * 0.2))],
            ]}
          />

          <p className="text-sm text-gray-500 mt-2 mb-6">
            Our headline does <strong>not</strong> use these within-district numbers. Against a
            control matched on market strength — comparable strong-market parcels citywide,
            not the weaker leftovers — MIN deterred an estimated{" "}
            <strong>{UNIT_LOSS.headlineLabel} housing units</strong> ({UNIT_LOSS.deterredTotalRange.label},
            counting conversions). The stable new-construction core of that is{" "}
            {UNIT_LOSS.newConstructionLabel} (a {UNIT_LOSS.matchedControlDid.label} difference-in-differences);
            conversions add the rest but are spikier. It lands below the within-district figures above
            precisely because those overstate.
          </p>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-5 text-center shadow-sm border-t-4 border-min-red">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">{UNIT_LOSS.headlineLabel}</div>
              <div className="text-sm text-gray-600 mt-1">Estimated housing units never built</div>
              <div className="text-xs text-gray-400 mt-1">market-matched, incl. conversions ({UNIT_LOSS.deterredTotalRange.label})</div>
            </div>
            <div className="bg-white rounded-xl p-5 text-center shadow-sm border-t-4 border-min-red">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">{UNIT_LOSS.affordableUnitsLostLabel}</div>
              <div className="text-sm text-gray-600 mt-1">Affordable units that would have been required</div>
              <div className="text-xs text-gray-400 mt-1">20% of lost units under MIN&rsquo;s own rules</div>
            </div>
            <div className="bg-white rounded-xl p-5 text-center shadow-sm border-t-4 border-bpn-dark">
              <div className="font-(family-name:--font-display) font-black text-3xl">{UNIT_LOSS.affordableUnitsProduced}</div>
              <div className="text-sm text-gray-600 mt-1">Affordable units actually delivered</div>
              <div className="text-xs text-gray-400 mt-1">with certificates of occupancy</div>
            </div>
          </div>
        </div>
      </PageSection>

      {/* District Breakdown */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            District Breakdown: CD7 Was Hit Hardest
          </h2>

          <DataTable
            caption="Change in permits inside vs. outside MIN, by district"
            headers={["Metric", "CD3 Inside", "CD3 Outside", "CD7 Inside", "CD7 Outside"]}
            rows={[
              ["All permits", `${BY_DISTRICT.cd3.allPermitsChange}%`, `${BY_DISTRICT.cd3.controlChange}%`, `${BY_DISTRICT.cd7.allPermitsChange}%`, `+${BY_DISTRICT.cd7.controlChange}%`],
              ["Large projects (10+u)", `${BY_DISTRICT.cd3.largeProjectChange}%`, `${BY_DISTRICT.cd3.controlLargeChange}%`, `${BY_DISTRICT.cd7.largeProjectChange}%`, `${BY_DISTRICT.cd7.controlLargeChange}%`],
              ["Entity/Developer permits", `${BY_DISTRICT.cd3.entityPermitsChange}%`, "−13.7%", `${BY_DISTRICT.cd7.entityPermitsChange}%`, "−3.5%"],
            ]}
          />

          <p className="text-gray-700 mt-4 mb-4">
            CD7 shows the starkest divergence: overall permits inside MIN dropped{" "}
            {Math.abs(BY_DISTRICT.cd7.allPermitsChange)}% while <em>growing</em>{" "}
            {BY_DISTRICT.cd7.controlChange}% outside.
          </p>

          <DataTable
            caption="Completed large-project units by district"
            headers={["District", "Pre-MIN", "Post-MIN", "Decline"]}
            rows={[
              ["CD3 (Gauthier)", `${fmt(BY_DISTRICT.cd3.completedUnits.pre)} units`, `${fmt(BY_DISTRICT.cd3.completedUnits.post)} units`, `−${BY_DISTRICT.cd3.completedUnits.decline}%`],
              ["CD7 (Lozada)", `${fmt(BY_DISTRICT.cd7.completedUnits.pre)} units`, `${fmt(BY_DISTRICT.cd7.completedUnits.post)} units`, `−${BY_DISTRICT.cd7.completedUnits.decline}%`],
            ]}
          />

          {/* District chart */}
          <h3 className="font-(family-name:--font-display) text-xl font-bold mt-8 mb-2">
            Large Permits by District
          </h3>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={3} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Legend />
                {minEffectiveIdx >= 0 && (
                  <ReferenceLine x={chartData[minEffectiveIdx]?.label} stroke="#c0392b" strokeWidth={2} strokeDasharray="5 5" />
                )}
                <Line type="monotone" dataKey="cd3LargeInside" stroke="#c0392b" strokeWidth={2} dot={{ r: 2 }} name="CD3 Inside MIN" />
                <Line type="monotone" dataKey="cd3LargeOutside" stroke="#f87171" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="CD3 Outside" />
                <Line type="monotone" dataKey="cd7LargeInside" stroke="#2563eb" strokeWidth={2} dot={{ r: 2 }} name="CD7 Inside MIN" />
                <Line type="monotone" dataKey="cd7LargeOutside" stroke="#93c5fd" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="CD7 Outside" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </PageSection>

      {/* Hot Submarket */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Hot Submarket Differential: {HOT_SUBMARKET.combined.differential} Percentage Points
          </h2>
          <p className="text-gray-700 mb-4">
            Addresses with 3+ total permits over the study period — the most actively
            developed sites — show the most extreme divergence.
          </p>

          <DataTable
            headers={["", "Inside MIN", "Outside MIN", "Differential"]}
            rows={[
              ["Combined", `${HOT_SUBMARKET.combined.inside}%`, `+${HOT_SUBMARKET.combined.outside}%`, `${HOT_SUBMARKET.combined.differential} percentage points`],
              ["CD3", `${HOT_SUBMARKET.cd3.inside}%`, `+${HOT_SUBMARKET.cd3.outside}%`, `${HOT_SUBMARKET.cd3.differential} percentage points`],
              ["CD7", `${HOT_SUBMARKET.cd7.inside}%`, `+${HOT_SUBMARKET.cd7.outside}%`, `${HOT_SUBMARKET.cd7.differential} percentage points`],
            ]}
          />

          <Callout variant="warning" title="110-point swing in CD7">
            <p>
              In District 7, active development sites inside MIN collapsed{" "}
              {Math.abs(HOT_SUBMARKET.cd7.inside)}% while equivalent sites outside MIN
              surged {HOT_SUBMARKET.cd7.outside}%. Builders didn&rsquo;t leave the
              neighborhood — they left the overlay.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Developer Activity */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Developer Activity Flipped
          </h2>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-bpn-card rounded-xl p-5">
              <div className="text-sm font-semibold text-gray-500 mb-2">Pre-MIN</div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="font-(family-name:--font-display) font-black text-2xl">{fmt(DEVELOPER_ACTIVITY.pre.inside)}</div>
                  <div className="text-xs text-gray-500">Inside MIN</div>
                </div>
                <div className="text-right">
                  <div className="font-(family-name:--font-display) font-black text-2xl">{fmt(DEVELOPER_ACTIVITY.pre.outside)}</div>
                  <div className="text-xs text-gray-500">Outside MIN</div>
                </div>
              </div>
              <div className="text-sm text-gray-600 mt-2">{DEVELOPER_ACTIVITY.pre.shareInside}% of developer activity was inside MIN</div>
            </div>
            <div className="bg-min-red-light rounded-xl p-5 border border-red-200">
              <div className="text-sm font-semibold text-red-600 mb-2">Post-MIN</div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">{fmt(DEVELOPER_ACTIVITY.post.inside)}</div>
                  <div className="text-xs text-gray-500">Inside MIN</div>
                </div>
                <div className="text-right">
                  <div className="font-(family-name:--font-display) font-black text-2xl">{fmt(DEVELOPER_ACTIVITY.post.outside)}</div>
                  <div className="text-xs text-gray-500">Outside MIN</div>
                </div>
              </div>
              <div className="text-sm text-red-700 mt-2">{DEVELOPER_ACTIVITY.post.shareInside}% of developer activity now inside MIN</div>
            </div>
          </div>

          <p className="text-gray-700">
            Entity and developer permits inside MIN fell {DEVELOPER_ACTIVITY.insideDeclinePct}%
            while falling only {DEVELOPER_ACTIVITY.outsideDeclinePct}% outside — a{" "}
            <strong>{DEVELOPER_ACTIVITY.differential} percentage point differential</strong>.
            Only {DEVELOPER_ACTIVITY.identifiedFlight} specific developers ({DEVELOPER_ACTIVITY.pctOfInsideActive}%
            of those active inside MIN pre-policy) were identified building outside
            MIN post-policy. The effect is less &ldquo;flight&rdquo; and more
            &ldquo;freeze.&rdquo;
          </p>
        </div>
      </PageSection>

      {/* Zoning Collapse */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Every Zoning Category Collapsed
          </h2>

          <DataTable
            caption="Large permits inside MIN, by zoning code"
            headers={["Zoning", "Pre-MIN", "Post-MIN", "Change"]}
            rows={ZONING_COLLAPSE.map((z) => [z.zone, z.pre.toString(), z.post.toString(), `${z.changePct}%`])}
          />

          <p className="text-gray-700 mt-4">
            IRMX — specifically designed to encourage industrial-to-residential
            conversion — collapsed 67%. The city upzoned these parcels for density,
            and MIN made the upzoning uneconomic.
          </p>
        </div>
      </PageSection>

      {/* No Threshold Gaming */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            No Evidence of 9-Unit Threshold Gaming
          </h2>
          <p className="text-gray-700 mb-4">
            Are developers downsizing projects to exactly 9 units to stay below
            MIN&rsquo;s 10-unit trigger? <strong>No.</strong> Post-MIN inside MIN,
            there were only {THRESHOLD_GAMING.postMinInsideNineUnit} nine-unit projects
            and {THRESHOLD_GAMING.postMinInsideEightUnit} eight-unit projects. The ratio
            of just-under (7–9 unit) to just-over (10–12 unit) projects actually{" "}
            <em>declined</em> from {THRESHOLD_GAMING.justUnderToJustOverRatio.pre} pre-MIN
            to {THRESHOLD_GAMING.justUnderToJustOverRatio.post} post-MIN.
          </p>

          <Callout variant="info" title={THRESHOLD_GAMING.finding}>
            <p>
              Developers are not strategically downsizing to avoid the mandate. They
              are simply choosing not to build in MIN zones at all.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Parcel Characteristics */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Highest-Value Parcels Stopped Developing
          </h2>

          <DataTable
            caption="Large-project parcels inside MIN"
            headers={["Characteristic", "Pre-MIN", "Post-MIN"]}
            rows={[
              ["Median lot size", `${fmt(PARCEL_SHIFT.pre.medianLotSqft)} sqft`, `${fmt(PARCEL_SHIFT.post.medianLotSqft)} sqft`],
              ["Median market value", `$${fmt(PARCEL_SHIFT.pre.medianMarketValue)}`, `$${fmt(PARCEL_SHIFT.post.medianMarketValue)}`],
              ["Entity/Developer share", `${PARCEL_SHIFT.pre.entityShare}%`, `${PARCEL_SHIFT.post.entityShare}%`],
              ["Individual share", `${PARCEL_SHIFT.pre.individualShare}%`, `${PARCEL_SHIFT.post.individualShare}%`],
            ]}
          />

          <p className="text-gray-700 mt-4">
            Post-MIN large projects skew toward smaller lots and lower-value
            properties, suggesting only marginal projects proceed. The highest-value
            parcels — the ones most likely to produce significant housing — stopped
            developing entirely.
          </p>
        </div>
      </PageSection>
    </>
  );
}
