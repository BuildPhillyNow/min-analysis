import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { TRANSIT_PROXIMITY, TOD_OVERLAY } from "@/data/min-stats";

const fmt = (n: number) => n.toLocaleString();

/**
 * TOC yield data from the TOC advocacy site analysis.
 * Hybrid: FAR bonus blocked by law (1,364 units, a hard floor) + a behavioral
 * deterrent. The behavioral component rests on the within-district DiD and is
 * PROVISIONAL pending re-derivation against the market-matched control (~450
 * citywide). minTotalImpact / per-station minLoss therefore include a provisional
 * component; minFarBlocked is the defensible floor.
 */
const TOC_IMPACT = {
  totalRealisticNoMin: 14527,
  minFarBlocked: 1364,
  minBehavioral: 1668,
  minTotalImpact: 3032,
  realisticWithMin: 11495,
  minPctOfYield: 20.9,
  byStation: [
    { station: "46th Street", district: 3, yieldNoMin: 2105, minLoss: 1430, yieldWithMin: 675, minCoverage: 100 },
    { station: "52nd Street", district: 3, yieldNoMin: 780, minLoss: 323, yieldWithMin: 457, minCoverage: 97.3 },
    { station: "56th Street", district: 3, yieldNoMin: 420, minLoss: 26, yieldWithMin: 394, minCoverage: 15.9 },
    { station: "60th Street", district: 3, yieldNoMin: 1261, minLoss: 0, yieldWithMin: 1261, minCoverage: 0.2 },
    { station: "63rd Street", district: 3, yieldNoMin: 1314, minLoss: 0, yieldWithMin: 1314, minCoverage: 0 },
    { station: "Frankford TC", district: 7, yieldNoMin: 1335, minLoss: 918, yieldWithMin: 417, minCoverage: 85.9 },
    { station: "Somerset", district: 7, yieldNoMin: 679, minLoss: 93, yieldWithMin: 586, minCoverage: 40.6 },
    { station: "Huntingdon", district: 7, yieldNoMin: 1186, minLoss: 220, yieldWithMin: 966, minCoverage: 65.6 },
    { station: "Berks", district: 7, yieldNoMin: 1606, minLoss: 22, yieldWithMin: 1584, minCoverage: 6.4 },
    { station: "Spring Garden", district: 1, yieldNoMin: 2571, minLoss: 0, yieldWithMin: 2571, minCoverage: 0 },
    { station: "Erie-Torresdale", district: 7, yieldNoMin: 151, minLoss: 0, yieldWithMin: 151, minCoverage: 0 },
    { station: "Allegheny", district: 7, yieldNoMin: 1119, minLoss: 0, yieldWithMin: 1119, minCoverage: 0 },
  ],
  byDistrict: [
    { district: 3, name: "Gauthier", yieldNoMin: 5880, farBlocked: 808, behavioral: 971, totalLoss: 1779, yieldWithMin: 4101 },
    { district: 7, name: "Lozada", yieldNoMin: 6076, farBlocked: 556, behavioral: 697, totalLoss: 1253, yieldWithMin: 4823 },
    { district: 1, name: "Squilla", yieldNoMin: 2571, farBlocked: 0, behavioral: 0, totalLoss: 0, yieldWithMin: 2571 },
  ],
};

export default function NearTransitPage() {
  const d3Stations = TOC_IMPACT.byStation.filter((s) => s.district === 3);
  const d7Stations = TOC_IMPACT.byStation.filter((s) => s.district === 7 && s.minLoss > 0);

  return (
    <>
      <PageHero
        title="Transit-Oriented Housing"
        subtitle="MIN has suppressed housing construction near the transit stations where the city most needs density — and now threatens to undermine the Mayor's Transit-Oriented Communities bill."
      />

      {/* Historical: What MIN did to near-transit development */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Transit-Adjacent Development Collapsed Inside MIN
          </h2>
          <p className="text-gray-700 mb-6">
            Large projects inside MIN declined most severely in the transit-adjacent
            areas where the city most wants density. The closer to transit, the
            steeper the decline — the opposite of what transit-oriented policy is
            supposed to achieve.
          </p>

          <DataTable
            caption="Large project permits (10+ units) by distance to BSL/MFL stations"
            headers={["Distance to Transit", "Inside MIN (change)", "Outside MIN (change)"]}
            rows={TRANSIT_PROXIMITY.byDistance.map((d) => [
              d.band,
              `${d.insidePre} → ${d.insidePost} (${d.insideChange > 0 ? "+" : ""}${d.insideChange}%)`,
              d.outsideChange != null
                ? `${d.outsideChange > 0 ? "+" : ""}${d.outsideChange}%`
                : "—",
            ])}
          />

          <p className="text-gray-700 mt-4 mb-4">
            The all-permits picture near transit tells the same story: inside MIN
            within a quarter mile of transit, permits fell{" "}
            {Math.abs(TRANSIT_PROXIMITY.allPermitsNearTransit.inside.changePct)}% while
            outside MIN they grew{" "}
            {TRANSIT_PROXIMITY.allPermitsNearTransit.outside.changePct}% — a{" "}
            <strong>
              {TRANSIT_PROXIMITY.allPermitsNearTransit.swingPp} percentage point swing
            </strong>.
          </p>

          <Callout variant="warning" title="Development near transit grew outside MIN and shrank inside it">
            <p>
              This is exactly backwards from what any transit-oriented policy should
              produce. The areas closest to high-frequency transit — the places with
              the best infrastructure to support density — are the places MIN
              suppressed the most.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* The Existing TOD Overlay Failed */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Existing TOD Overlay Did Not Counteract MIN
          </h2>
          <p className="text-gray-700 mb-4">
            Philadelphia&rsquo;s existing Transit-Oriented Development overlay
            (§14-513) applies within 500 feet of 13 designated MFL stations. It
            provides height bonuses, increased FAR, up to 50% more dwelling units,
            and reduced parking. If transit-oriented incentives could overcome
            MIN&rsquo;s affordability mandate, development within the TOD should have
            held up. It did not.
          </p>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-white rounded-xl p-5 text-center shadow-sm border-t-4 border-min-red">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">
                −{TOD_OVERLAY.largeProjectDeclinePct}%
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Decline in large projects inside TOD boundaries
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {TOD_OVERLAY.largeProjectsPre.permits} → {TOD_OVERLAY.largeProjectsPost.permits} permits
              </div>
            </div>
            <div className="bg-white rounded-xl p-5 text-center shadow-sm border-t-4 border-min-red">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">
                −{TOD_OVERLAY.unitDeclinePct}%
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Decline in housing units inside TOD boundaries
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {fmt(TOD_OVERLAY.largeProjectsPre.units)} → {fmt(TOD_OVERLAY.largeProjectsPost.units)} units
              </div>
            </div>
          </div>

          <p className="text-gray-700 mb-4">
            Only {TOD_OVERLAY.totalPermitsInTod} of the study&rsquo;s {fmt(11431)} permits
            ({TOD_OVERLAY.shareOfAll}%) fell within the actual 500-foot TOD overlay.
            The 2 post-MIN large projects are both at Berks Station — the same
            developer corridor that was active pre-MIN. No new developers entered any
            TOD zone after MIN took effect.
          </p>

          <Callout variant="info" title={`${TOD_OVERLAY.gauthierStations.names.join(", ")} Street stations`}>
            <p>
              Councilmember Gauthier&rsquo;s four western MFL stations —{" "}
              {TOD_OVERLAY.gauthierStations.names.join(", ")} —{" "}
              {TOD_OVERLAY.gauthierStations.note}. The 500-foot TOD radius captures
              very little developable land in these areas, and MIN makes what little
              there is uneconomic. This directly informed the TOC bill&rsquo;s
              expansion to a quarter-mile radius.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Base Zoning: Where the damage is concentrated */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Damage Is Concentrated in Transit-Oriented Zoning
          </h2>
          <p className="text-gray-700 mb-4">
            The zoning categories most affected by MIN — CMX-3, CMX-4, CMX-5, IRMX,
            ICMX — are not randomly distributed across the city. They are
            deliberately mapped along commercial corridors and near transit stations,
            because those are the places the city&rsquo;s zoning code directs density.
            MIN effectively downzoned these transit-oriented categories by making
            their bonus capacity inaccessible.
          </p>

          <DataTable
            caption="Large permits (10+ units) inside MIN by zoning category, pre vs. post"
            headers={["Zone", "Pre-MIN", "Post-MIN", "Change", "Pre Units", "Post Units", "Unit Change"]}
            rows={[
              ["CMX-5", "3", "0", "−100%", "886", "0", "−100%"],
              ["CMX-2.5", "19", "3", "−82%", "853", "68", "−91%"],
              ["ICMX", "6", "1", "−81%", "305", "20", "−93%"],
              ["CMX-3", "8", "2", "−72%", "539", "70", "−86%"],
              ["IRMX", "15", "5", "−63%", "1,026", "346", "−62%"],
              ["CMX-4", "10", "4", "−55%", "1,303", "1,059", "−10%"],
              ["CMX-2", "22", "7", "−65%", "538", "154", "−68%"],
              ["RM-1", "22", "20", "+1%", "660", "599", "+1%"],
            ]}
          />

          <div className="grid md:grid-cols-2 gap-4 mt-6 mb-6">
            <div className="bg-min-red-light rounded-xl p-5 border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red mb-1">
                52%
              </div>
              <div className="text-sm text-gray-700">
                of all lost housing units inside MIN were in <strong>FAR-bonus zones</strong>{" "}
                (CMX-3/4/5, RMX-3, IRMX, ICMX) — the commercial and mixed-use
                categories mapped along transit corridors
              </div>
              <div className="text-xs text-gray-500 mt-2">
                permits in these zones fell 42 → 12 (−68%) — the biggest share of
                the within-district decline
              </div>
            </div>
            <div className="bg-bpn-card rounded-xl p-5">
              <div className="font-(family-name:--font-display) font-black text-2xl mb-1">
                +1%
              </div>
              <div className="text-sm text-gray-700">
                RM-1 (multi-family residential) was essentially <strong>flat</strong>{" "}
                — most RM-1 projects produce 2–6 units and stay below MIN&rsquo;s
                10-unit trigger
              </div>
              <div className="text-xs text-gray-500 mt-2">
                22 → 20 permits, 660 → 599 units
              </div>
            </div>
          </div>

          <Callout variant="info" title="Base zoning does the heavy lifting, not overlays">
            <p>
              Much of the debate around transit-oriented housing focuses on overlay
              districts — TOD, TOC, MIN. But the data shows that the base zoning
              map is what actually determines housing capacity. CMX-3, CMX-4, and
              CMX-5 are mapped near transit because the city wants density there.
              When MIN blocks the floor area bonuses in these categories, it
              effectively reverses the zoning map&rsquo;s intent. The TOC
              overlay&rsquo;s 30% FAR bonus adds capacity at the margins; MIN
              removes it at the foundation. The result is a net loss for
              transit-area housing production and the ridership growth that comes
              with it.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Forward-looking: TOC Bill Impact */}
      <PageSection>
        <div className="max-w-5xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Looking Forward: MIN&rsquo;s Threat to the TOC Bill
          </h2>
          <p className="text-gray-700 mb-6">
            Mayor Parker&rsquo;s Transit-Oriented Communities bill would expand the
            TOD overlay from 500 feet to a quarter mile around the same 13 MFL
            stations, granting a 50% density bonus for smaller-scale zones and a 30%
            FAR bonus for larger commercial zones. But the bill explicitly excludes
            the 30% FAR bonus for properties inside the MIN overlay (§14-513(5)(a)(.2)) —
            a {fmt(TOC_IMPACT.minFarBlocked)}-unit loss that follows directly from the
            statute, about {Math.round((TOC_IMPACT.minFarBlocked / TOC_IMPACT.totalRealisticNoMin) * 100)}% of the{" "}
            {fmt(TOC_IMPACT.totalRealisticNoMin)} units the bill would otherwise unlock.
            A behavioral deterrent likely compounds this; the additional{" "}
            {fmt(TOC_IMPACT.minBehavioral)}-unit estimate shown below rests on the
            within-district comparison and is being revised against the market-matched
            control, so treat it as provisional.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="bg-bpn-card rounded-xl p-5 text-center">
              <div className="font-(family-name:--font-display) font-black text-3xl text-bpn-green">
                +{fmt(TOC_IMPACT.totalRealisticNoMin)}
              </div>
              <div className="text-sm text-gray-600 mt-1">TOC yield without MIN</div>
              <div className="text-xs text-gray-400">realistic, cost-cliff adjusted</div>
            </div>
            <div className="bg-min-red-light rounded-xl p-5 text-center border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">
                −{fmt(TOC_IMPACT.minTotalImpact)}
              </div>
              <div className="text-sm text-gray-600 mt-1">Units lost to MIN</div>
              <div className="text-xs text-gray-400">
                {fmt(TOC_IMPACT.minFarBlocked)} FAR blocked (law) + {fmt(TOC_IMPACT.minBehavioral)} behavioral (provisional)
              </div>
            </div>
            <div className="bg-bpn-card rounded-xl p-5 text-center">
              <div className="font-(family-name:--font-display) font-black text-3xl">
                +{fmt(TOC_IMPACT.realisticWithMin)}
              </div>
              <div className="text-sm text-gray-600 mt-1">TOC yield with MIN</div>
              <div className="text-xs text-gray-400">{TOC_IMPACT.minPctOfYield}% reduction</div>
            </div>
          </div>

          <h3 className="font-(family-name:--font-display) text-xl font-bold mb-3">
            Impact by Station
          </h3>

          <DataTable
            caption="TOC housing yield estimates by MFL station, with MIN impact"
            headers={["Station", "CD", "MIN Coverage", "Yield (no MIN)", "MIN Loss", "Net Yield", "% Lost"]}
            rows={TOC_IMPACT.byStation
              .sort((a, b) => b.minLoss - a.minLoss)
              .map((s) => [
                s.station,
                `D${s.district}`,
                s.minCoverage > 0 ? `${s.minCoverage}%` : "—",
                fmt(s.yieldNoMin),
                s.minLoss > 0 ? `−${fmt(s.minLoss)}` : "—",
                fmt(s.yieldWithMin),
                s.minLoss > 0 ? `${((s.minLoss / s.yieldNoMin) * 100).toFixed(0)}%` : "—",
              ])}
          />

          <p className="text-sm text-gray-500 mt-2 mb-6">
            Yields are for near-term opportunity sites (soft sites) using the BPN
            zoning rules engine with Eriksen &amp; Orlando (2022) construction cost
            thresholds. MIN impact combines a hard floor — the FAR bonus blocked by
            law for CMX-3/4/5/RMX-3 (1,364 units) — with a behavioral-deterrent
            estimate for density zones with 10+ unit capacity. The behavioral share
            rests on the within-district comparison and is being revised against the
            market-matched control, so per-station losses that include it are
            provisional.
          </p>
        </div>
      </PageSection>

      {/* The Two Mechanisms */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            How MIN Undermines TOC: Two Mechanisms
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-bpn-card rounded-xl p-5">
              <div className="text-min-red font-bold text-sm uppercase tracking-wide mb-2">
                Mechanism 1: Legal Block
              </div>
              <div className="font-(family-name:--font-display) font-black text-2xl mb-2">
                −{fmt(TOC_IMPACT.minFarBlocked)} units
              </div>
              <p className="text-sm text-gray-700">
                The TOC bill&rsquo;s 30% FAR bonus for CMX-3, CMX-4, CMX-5, and
                RMX-3 parcels is explicitly excluded inside the MIN overlay per
                §14-513(5)(a)(.2). This is a hard legal block written into the
                bill text — these bonus units simply do not exist on paper for
                MIN parcels.
              </p>
            </div>
            <div className="bg-bpn-card rounded-xl p-5">
              <div className="text-min-red font-bold text-sm uppercase tracking-wide mb-2">
                Mechanism 2: Behavioral Deterrent
              </div>
              <div className="font-(family-name:--font-display) font-black text-2xl mb-2">
                −{fmt(TOC_IMPACT.minBehavioral)} units
              </div>
              <p className="text-sm text-gray-700">
                For density-bonus zones (RM-1, CMX-1, CMX-2, CMX-2.5), the 50%
                TOC density bonus is legally available inside MIN. But our
                difference-in-differences analysis shows that 54% of new
                construction projects with 10+ unit capacity inside MIN do not
                proceed — the unfunded affordability mandate deters construction
                even where the bonus is technically accessible.
              </p>
            </div>
          </div>
        </div>
      </PageSection>

      {/* By District */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Impact by Council District
          </h2>

          <DataTable
            caption="TOC yield by council district, with MIN overlay impact breakdown"
            headers={["District", "Yield (no MIN)", "FAR Blocked", "Behavioral", "Total MIN Loss", "Net Yield"]}
            rows={TOC_IMPACT.byDistrict.map((d) => [
              `D${d.district} (${d.name})`,
              fmt(d.yieldNoMin),
              d.farBlocked > 0 ? `−${fmt(d.farBlocked)}` : "—",
              d.behavioral > 0 ? `−${fmt(d.behavioral)}` : "—",
              d.totalLoss > 0 ? `−${fmt(d.totalLoss)}` : "—",
              fmt(d.yieldWithMin),
            ])}
          />

          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-min-red">
              <h3 className="font-bold text-gray-800 mb-2">
                District 3 (Gauthier) — {((1779 / 5880) * 100).toFixed(0)}% of yield lost
              </h3>
              <p className="text-sm text-gray-600">
                46th Street (100% MIN coverage) and 52nd Street (97%) are the
                hardest hit. These stations have heavy CMX-2 and CMX-2.5
                concentrations with larger lot sizes that cross the 10-unit
                threshold. 46th Street alone loses 1,430 of its 2,105 potential
                units — a 68% reduction at what should be D3&rsquo;s strongest
                TOC station.
              </p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-min-red">
              <h3 className="font-bold text-gray-800 mb-2">
                District 7 (Lozada) — {((1253 / 6076) * 100).toFixed(0)}% of yield lost
              </h3>
              <p className="text-sm text-gray-600">
                Frankford TC (86% MIN coverage) bears the brunt, losing 918 of
                1,335 potential units. Somerset (41% coverage) and Huntingdon
                (66%) are also affected but to a lesser degree. Most D7
                parcels are small RM-1 lots that stay under 10 units and are
                not legally subject to MIN.
              </p>
            </div>
          </div>

          <Callout variant="info" title="Full TOC Analysis Available">
            <p>
              Build Philly Now&rsquo;s{" "}
              <a href="https://philly-toc.netlify.app/" className="text-bpn-green underline font-medium" target="_blank" rel="noopener noreferrer">
                TOC advocacy site
              </a>{" "}
              includes the complete housing yield analysis, council district
              breakdowns, soft site classification methodology, and the
              six-corridor expansion scenario. See the{" "}
              <a href="https://philly-toc.netlify.app/impact-analysis/" className="text-bpn-green underline font-medium" target="_blank" rel="noopener noreferrer">
                impact analysis
              </a>{" "}
              for the full TOC bill housing yield breakdown.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Bottom line */}
      <PageSection background="cream">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Pattern Is Clear
          </h2>
          <p className="text-gray-700 text-lg mb-4">
            MIN has already suppressed near-transit development by{" "}
            {TRANSIT_PROXIMITY.allPermitsNearTransit.swingPp} percentage points.
            The existing 500-foot TOD overlay could not overcome it. Now the same
            overlay blocks the TOC bill&rsquo;s FAR bonus by statute — at least{" "}
            {fmt(TOC_IMPACT.minFarBlocked)} units toward Philadelphia&rsquo;s
            30,000-home goal, with a behavioral deterrent likely adding more.
          </p>
          <p className="text-gray-700 text-lg">
            The choice facing Council is whether to let an unfunded affordability
            mandate — one that has produced 19 affordable units in three years —
            continue to undermine the city&rsquo;s most significant transit-oriented
            housing initiative.
          </p>
        </div>
      </PageSection>
    </>
  );
}
