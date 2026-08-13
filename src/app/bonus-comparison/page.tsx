import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import {
  MIHB_CUMULATIVE,
  MIHB_ANNUAL,
  MIN_VS_MIHB,
  BANNED_BONUSES,
  YEAR_BY_YEAR,
  CUMULATIVE_COMPARISON,
  CD3_CD7_LOST_REVENUE,
} from "@/data/mihb-stats";
import { UNIT_LOSS, MIN_PIPELINE } from "@/data/min-stats";

const fmt = (n: number) => n.toLocaleString();
const fmtM = (n: number) => `$${(n / 1000000).toFixed(1)}M`;

export default function BonusComparisonPage() {
  const mihb = MIN_VS_MIHB.mihb;
  const min = MIN_VS_MIHB.min;

  return (
    <>
      <PageHero
        title="Two Approaches to Mixed-Income Housing"
        subtitle="Philadelphia has two programs that aim to produce affordable housing through private development. One incentivizes construction. The other has deterred it."
      />

      {/* 1. Side-by-side comparison */}
      <PageSection>
        <div className="max-w-5xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-6">
            The Mixed Income Housing Bonus vs. the MIN Overlay
          </h2>

          <DataTable
            headers={["", "MIHB (Voluntary Bonus)", "MIN (Mandatory Overlay)"]}
            rows={[
              ["Type", mihb.type, min.type],
              ["How it works", mihb.mechanism, min.mechanism],
              ["Geography", mihb.geography, min.geography],
              ["Set-aside requirement", `${mihb.setAsidePct}% at ${mihb.affordabilityLevel}`, `${min.setAsidePct}% at ${min.affordabilityLevel}`],
              ["Fee-in-lieu option", "Yes — developer can pay into Housing Trust Fund instead of building units", "No — on-site units required (5% waiver available but never used)"],
              ["Effect on construction", mihb.effectOnProduction, min.effectOnProduction],
              ["Affordable units created", `${mihb.affordableDelivered} (CO issued)`, `${min.affordableDelivered} (CO issued)`],
              ["Under construction", fmt(mihb.affordableUnderConstruction), fmt(min.affordableUnderConstruction)],
              ["Revenue to city", mihb.revenueLabel, min.revenueLabel],
            ]}
          />

          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="bg-bpn-card rounded-xl p-6 border-t-4 border-bpn-green">
              <h3 className="font-(family-name:--font-display) font-bold text-lg text-bpn-green mb-3">
                MIHB: The Voluntary Bonus
              </h3>
              <div className="space-y-3">
                <div>
                  <div className="font-(family-name:--font-display) font-black text-3xl text-bpn-green">
                    {MIHB_CUMULATIVE.totalAffordableCreated}
                  </div>
                  <div className="text-sm text-gray-600">affordable units built ({MIHB_CUMULATIVE.totalAffordableInPipeline} more in the pipeline)</div>
                </div>
                <div>
                  <div className="font-(family-name:--font-display) font-black text-3xl text-bpn-green">
                    {MIHB_CUMULATIVE.contributionsLabel}
                  </div>
                  <div className="text-sm text-gray-600">in payments to the city for housing programs</div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Citywide, since 2017. Source: 2025 Mixed Income Housing Program Report.
                </p>
              </div>
            </div>

            <div className="bg-min-red-light rounded-xl p-6 border-t-4 border-min-red">
              <h3 className="font-(family-name:--font-display) font-bold text-lg text-min-red mb-3">
                MIN: The Mandatory Overlay
              </h3>
              <div className="space-y-3">
                <div>
                  <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">
                    {min.affordableDelivered + min.affordableUnderConstruction}
                  </div>
                  <div className="text-sm text-gray-600">affordable units delivered or under construction</div>
                </div>
                <div>
                  <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">
                    {min.revenueLabel}
                  </div>
                  <div className="text-sm text-gray-600">in revenue to the city</div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  CD3 + CD7 only, since July 2022. Source: Planning Dept list + L&I permit data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </PageSection>

      {/* 2. Year-by-Year Production */}
      <PageSection background="cream">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Year-by-Year Housing Production
          </h2>
          <p className="text-gray-700 mb-6">
            A side-by-side comparison of affordable and market-rate housing
            production under both programs. MIHB numbers reflect building permits
            issued and certificates of occupancy; MIN numbers reflect the Planning
            Department&rsquo;s project tracking list verified against L&amp;I permit
            records.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-bpn-dark text-white">
                  <th className="p-2 text-left" rowSpan={2}>Year</th>
                  <th className="p-2 text-center border-l border-white/20" colSpan={4}>MIHB (Voluntary Bonus)</th>
                  <th className="p-2 text-center border-l border-white/20" colSpan={4}>MIN (Mandatory Overlay)</th>
                </tr>
                <tr className="bg-bpn-dark/80 text-white text-xs">
                  <th className="p-1.5 text-center border-l border-white/20">Affordable (BP)</th>
                  <th className="p-1.5 text-center">Affordable (CO)</th>
                  <th className="p-1.5 text-center">Market-Rate Bonus</th>
                  <th className="p-1.5 text-center">Revenue</th>
                  <th className="p-1.5 text-center border-l border-white/20">Affordable (BP)</th>
                  <th className="p-1.5 text-center">Affordable (CO)</th>
                  <th className="p-1.5 text-center">Market-Rate</th>
                  <th className="p-1.5 text-center">Note</th>
                </tr>
              </thead>
              <tbody>
                {YEAR_BY_YEAR.map((row, i) => (
                  <tr key={row.year} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="p-2 font-semibold">{row.year}</td>
                    <td className="p-2 text-center border-l border-gray-200 text-bpn-green font-medium">{row.mihb.affordableBP}</td>
                    <td className="p-2 text-center text-bpn-green font-medium">{row.mihb.affordableCO}</td>
                    <td className="p-2 text-center">{row.mihb.marketRateBonus != null ? fmt(row.mihb.marketRateBonus) : "—"}</td>
                    <td className="p-2 text-center text-bpn-green font-medium">{fmtM(row.mihb.revenue)}</td>
                    <td className="p-2 text-center border-l border-gray-200 text-min-red font-medium">{row.min.affordableBP || "—"}</td>
                    <td className="p-2 text-center text-min-red font-medium">{row.min.affordableCO || "—"}</td>
                    <td className="p-2 text-center">{row.min.marketRate || "—"}</td>
                    <td className="p-2 text-xs text-gray-500 max-w-48">{row.min.note}</td>
                  </tr>
                ))}
                <tr className="bg-bpn-dark/10 font-bold border-t-2 border-gray-300">
                  <td className="p-2">Cumulative</td>
                  <td className="p-2 text-center border-l border-gray-200 text-bpn-green">{CUMULATIVE_COMPARISON.mihb.affordableTotal}</td>
                  <td className="p-2 text-center text-bpn-green">{CUMULATIVE_COMPARISON.mihb.affordableCreated}</td>
                  <td className="p-2 text-center">{CUMULATIVE_COMPARISON.mihb.marketRateBonusUnits}</td>
                  <td className="p-2 text-center text-bpn-green">{CUMULATIVE_COMPARISON.mihb.revenueLabel}</td>
                  <td className="p-2 text-center border-l border-gray-200 text-min-red">{CUMULATIVE_COMPARISON.min.affordableUnderConstruction + CUMULATIVE_COMPARISON.min.affordableDelivered}</td>
                  <td className="p-2 text-center text-min-red">{CUMULATIVE_COMPARISON.min.affordableDelivered}</td>
                  <td className="p-2 text-center">90</td>
                  <td className="p-2 text-xs text-gray-500">+{CUMULATIVE_COMPARISON.min.affordablePaperOnly} on paper (ZP only)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-xs text-gray-500 mt-3">
            Sources: Annual Mixed Income Housing Programs Reports (City of Philadelphia DPD, 2019–2024).
            MIHB revenue includes fee-in-lieu payments only. The 2021 spike reflects the tax abatement
            deadline rush.
          </p>
        </div>
      </PageSection>

      {/* 3. Zoning Category Breakdown */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            What Zoning Categories Produced Results?
          </h2>
          <p className="text-gray-700 mb-4">
            Matching project addresses to OPA parcel records reveals where each
            program actually produced housing — and where MIN&rsquo;s mandate
            created a dead zone.
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-(family-name:--font-display) font-bold text-lg text-bpn-green mb-3">
                MIHB Projects (53 matched)
              </h3>
              <DataTable
                headers={["Zone", "Projects", "Affordable Units"]}
                rows={[
                  ["CMX-2", "35 (66%)", "127"],
                  ["RM-1", "10 (19%)", "54"],
                  ["CMX-2.5", "2", "11"],
                  ["CMX-4", "1", "9"],
                  ["IRMX", "1", "15"],
                  ["CMX-1", "1", "1"],
                  ["Other (RSA)", "3", "10"],
                ]}
              />
            </div>
            <div>
              <h3 className="font-(family-name:--font-display) font-bold text-lg text-min-red mb-3">
                MIN Projects (16 matched)
              </h3>
              <DataTable
                headers={["Zone", "Projects", "Affordable Units"]}
                rows={[
                  ["RM-1", "7 (44%)", "38"],
                  ["CMX-2", "5 (31%)", "28"],
                  ["CMX-2.5", "3 (19%)", "49"],
                  ["CMX-3/4/5", "0 (0%)", "0"],
                  ["Other (RSA)", "1", "18"],
                ]}
              />
              <p className="text-xs text-min-red font-medium mt-2">
                Zero projects in FAR-bonus zones. MIN blocked the bonuses that make
                these categories viable.
              </p>
            </div>
          </div>

          <Callout variant="info" title="The bonus as a safety valve">
            <p>
              91% of MIHB projects are in density-bonus zones — predominantly
              CMX-2 neighborhood commercial corridors. These are not mega-developments
              getting a windfall. They are 10–30 unit projects where the bonus adds
              a handful of units that help the project pencil. A developer building
              12 units can build 14 with the bonus, or pay $60,000 into the Housing
              Trust Fund. Either way, the project gets built and the city benefits.
            </p>
            <p className="mt-2">
              The fee-in-lieu option is a safety valve. If Council sets the on-site
              requirements at levels the market can&rsquo;t absorb, developers can
              still contribute to affordable housing through the fee. MIN eliminated
              this flexibility. The result was not developers building exactly to the
              Council member&rsquo;s specifications — it was a reduction in overall
              projects. The city got neither the affordable units nor the revenue.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* 4. Banned Bonuses */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            How MIN Blocks the Bonus System
          </h2>
          <p className="text-gray-700 mb-4">
            The zero-FAR-zone finding above is not a coincidence. MIN does not
            simply impose an affordability mandate — it also blocks access to the
            floor area bonuses that are the primary mechanism through which MIHB
            generates both affordable units and fee-in-lieu revenue.
          </p>

          <div className="bg-white rounded-xl p-5 mb-6 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-3">
              In {BANNED_BONUSES.blockedZones.join(", ")} zones inside MIN:
            </h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-min-red font-bold mt-0.5">×</span>
                <span className="text-sm text-gray-700">
                  <strong>30% FAR bonus from TOC</strong> — blocked per §14-513(5)(a)(.2). This alone costs
                  an estimated {fmt(BANNED_BONUSES.tocUnitsBlockedByFar)} housing units in the TOC zone.
                </span>
              </li>
              {BANNED_BONUSES.blockedBonusTypes.map((b) => (
                <li key={b.name} className="flex items-start gap-2">
                  <span className="text-min-red font-bold mt-0.5">×</span>
                  <span className="text-sm text-gray-700">
                    <strong>{b.name}</strong> ({b.section}) — {b.note}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-3">
              Why zero MIN projects in FAR-bonus zones?
            </h3>
            <p className="text-sm text-gray-700 mb-2">
              CMX-3, CMX-4, and CMX-5 are the zoning categories where the city
              intends the most housing density — mapped along commercial corridors
              and near transit. MIN blocks the floor area bonuses that make large
              projects viable in these zones. The historical permit data confirms
              the result: FAR-bonus zones collapsed 68% in large permits after MIN,
              and not a single MIN-compliant project has been built in any
              FAR-bonus zone.
            </p>
            <p className="text-sm text-gray-700">
              By contrast, MIHB has produced projects in CMX-4 and IRMX — because
              the voluntary program lets developers access bonuses while choosing
              how to contribute to affordability (on-site units or fee). MIN removes
              that choice and removes those projects from the pipeline.
            </p>
          </div>
        </div>
      </PageSection>

      {/* 5. Revenue: What MIN Cost CD3+CD7 */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            What MIN Cost in Housing Trust Fund Revenue
          </h2>
          <p className="text-gray-700 mb-4">
            MIHB&rsquo;s fee-in-lieu option created a revenue stream for the Housing
            Trust Fund — money the city receives for free from developers who choose
            to pay rather than build affordable units on-site. Citywide, this has
            generated {MIHB_CUMULATIVE.contributionsLabel} since 2019 for home
            repairs, adaptive modifications, rental assistance, and new affordable
            housing. MIN banned this option in Districts 3 and 7.
          </p>

          <DataTable
            caption="MIHB payments to the city by year (citywide)"
            headers={["Year", "Payments", "Projects", "Affordable Started", "Note"]}
            rows={MIHB_ANNUAL.map((y) => [
              y.year.toString(),
              fmtM(y.payments),
              y.projects?.toString() ?? "—",
              y.affordableUnitsStarted?.toString() ?? "—",
              y.note,
            ])}
          />

          <p className="text-sm text-gray-500 mt-3 mb-6">
            The 2021 spike reflects the tax abatement deadline rush. The post-2022
            decline is citywide, driven by the abatement phaseout and higher interest
            rates — not MIN. But within CD3+CD7, MIN banned the fee-in-lieu option
            entirely, eliminating revenue that would have flowed to the HTF from
            those neighborhoods.
          </p>

          <h3 className="font-(family-name:--font-display) text-xl font-bold mb-3">
            Estimated Lost Revenue from Districts 3 &amp; 7
          </h3>
          <p className="text-gray-700 mb-4">
            Of the ~{fmt(CD3_CD7_LOST_REVENUE.lostUnitsInsideMin)} units deterred
            by MIN, approximately {(CD3_CD7_LOST_REVENUE.feeInLieuRate * 100).toFixed(0)}%
            would have chosen the fee-in-lieu option (the citywide MIHB average),
            generating revenue instead of on-site units.
          </p>

          <DataTable
            caption="Estimated lost Housing Trust Fund revenue from CD3+CD7"
            headers={["Scenario", "Fee Rate", "Fee-Paying Units", "Lost Revenue", "BSRP Grants"]}
            rows={[
              [
                "At MIN rate (conservative)",
                `$${fmt(CD3_CD7_LOST_REVENUE.conservativeFee)}/DU`,
                fmt(CD3_CD7_LOST_REVENUE.estimatedFeePayingUnits),
                CD3_CD7_LOST_REVENUE.conservativeLostRevenueLabel,
                `${fmt(CD3_CD7_LOST_REVENUE.conservativeBsrpGrants)} households`,
              ],
              [
                "At MIHB Low Income rate",
                "$17,700/DU",
                fmt(CD3_CD7_LOST_REVENUE.estimatedFeePayingUnits),
                CD3_CD7_LOST_REVENUE.mihbRateLostRevenueLabel,
                `${fmt(CD3_CD7_LOST_REVENUE.mihbRateBsrpGrants)} households`,
              ],
            ]}
          />

          <div className="bg-bpn-card rounded-xl p-5 mt-6">
            <h4 className="font-bold text-gray-800 mb-2">
              Free money vs. borrowed money
            </h4>
            <p className="text-sm text-gray-700">
              MIHB revenue comes to the city at zero cost — developers pay it
              voluntarily in exchange for density bonuses. By contrast, the
              city&rsquo;s 2023 Neighborhood Preservation Initiative (HOME) bond
              borrowed over $400M for housing programs at municipal bond interest
              rates. Every dollar of MIHB revenue MIN suppressed in CD3+CD7 is a
              dollar the city either had to borrow or didn&rsquo;t spend on housing
              programs. The estimated{" "}
              {CD3_CD7_LOST_REVENUE.conservativeLostRevenueLabel}–{CD3_CD7_LOST_REVENUE.mihbRateLostRevenueLabel}{" "}
              in lost free revenue could have funded{" "}
              {fmt(CD3_CD7_LOST_REVENUE.conservativeBsrpGrants)}–{fmt(CD3_CD7_LOST_REVENUE.mihbRateBsrpGrants)}{" "}
              Basic Systems Repair grants for low-income homeowners — without
              borrowing a cent.
            </p>
          </div>

          <Callout variant="info" title="What the Housing Trust Fund pays for">
            <p>
              The Basic Systems Repair Program provides grants of up to $20,000 for
              low-income homeowners to repair electrical, plumbing, heating, and
              roofing systems. The Adaptive Modifications Program provides free home
              adaptations for people with disabilities. The Housing Trust Fund also
              supports rental assistance, homelessness prevention, and new affordable
              housing construction. In fiscal year 2022–23 alone, the BSRP served
              2,362 households citywide.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* 6. MIN Pipeline Reality Check */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            MIN&rsquo;s Pipeline: Paper vs. Reality
          </h2>
          <p className="text-gray-700 mb-6">
            The city&rsquo;s Planning Department reports{" "}
            {MIN_PIPELINE.delivered.projects + MIN_PIPELINE.underConstruction.projects + MIN_PIPELINE.zoningOnly.total.projects}{" "}
            projects in MIN&rsquo;s pipeline. A closer look at permit status reveals
            most exist only on paper.
          </p>

          <DataTable
            caption="MIN project pipeline by status (as of March 2026)"
            headers={["Status", "Projects", "Total Units", "Affordable Units", "Assessment"]}
            rows={[
              ["Delivered (CO issued)", MIN_PIPELINE.delivered.projects.toString(), fmt(MIN_PIPELINE.delivered.totalUnits), fmt(MIN_PIPELINE.delivered.affordableUnits), "People living there"],
              ["Under construction (BP)", MIN_PIPELINE.underConstruction.projects.toString(), fmt(MIN_PIPELINE.underConstruction.totalUnits), fmt(MIN_PIPELINE.underConstruction.affordableUnits), "Active construction"],
              ["Expired zoning permits", MIN_PIPELINE.zoningOnly.expired.projects.toString(), fmt(MIN_PIPELINE.zoningOnly.expired.totalUnits), fmt(MIN_PIPELINE.zoningOnly.expired.affordableUnits), MIN_PIPELINE.zoningOnly.expired.note],
              ["Stalled (18+ months, no BP)", MIN_PIPELINE.zoningOnly.stalled.projects.toString(), fmt(MIN_PIPELINE.zoningOnly.stalled.totalUnits), fmt(MIN_PIPELINE.zoningOnly.stalled.affordableUnits), MIN_PIPELINE.zoningOnly.stalled.note],
              ["Recent ZP (<18 months)", MIN_PIPELINE.zoningOnly.recent.projects.toString(), fmt(MIN_PIPELINE.zoningOnly.recent.totalUnits), fmt(MIN_PIPELINE.zoningOnly.recent.affordableUnits), "Too early to assess"],
            ]}
          />

          <p className="text-sm text-gray-500 mt-2 mb-4">
            None of the 18 projects match the city&rsquo;s subsidized affordable
            housing inventory. All are private market developers. Average time since
            zoning permit for paper-only projects: {MIN_PIPELINE.zoningOnly.avgMonthsSinceZP} months.
          </p>

          <Callout variant="warning" title="The bottom line on affordable housing production">
            <p>
              MIHB has created {MIHB_CUMULATIVE.totalAffordableCreated} affordable
              units (with certificates of occupancy) and generated{" "}
              {MIHB_CUMULATIVE.contributionsLabel} in revenue for housing programs —
              all while incentivizing more construction. MIN has delivered{" "}
              {min.affordableDelivered} affordable units and $0 in revenue, while
              deterring an estimated {UNIT_LOSS.headlineLabel} housing units that
              would have included ~{UNIT_LOSS.affordableUnitsLostLabel} affordable
              units under MIN&rsquo;s own 20% requirement.
            </p>
          </Callout>
        </div>
      </PageSection>
    </>
  );
}
