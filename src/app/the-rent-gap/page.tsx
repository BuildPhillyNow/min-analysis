"use client";

import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";
import { SubsidyDial } from "@/components/SubsidyDial";
import { MIN_RENTS, RENT_GAP_ZIPS, RENT_GAP_META } from "@/data/rent-gap";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const usd = (n: number) => `$${n.toLocaleString()}`;

const safmrGaps = RENT_GAP_ZIPS.map((z) => z.safmr_minus_min_2br);
const minSafmrGap = Math.min(...safmrGaps);
const maxSafmrGap = Math.max(...safmrGaps);
const chartData = RENT_GAP_ZIPS.map((z) => ({
  hood: z.hood,
  voucher: z.safmr.br2,
  marketBlended: z.market_allunit,
  market2br: z.market_2br_est,
}));

// How often the voucher standard sits above even the blended Zillow index
const aboveBlended = RENT_GAP_ZIPS.filter(
  (z) => z.market_allunit != null && z.safmr.br2 > z.market_allunit,
).length;

export default function RentGapPage() {
  return (
    <>
      <PageHero
        title="The Rent Gap"
        subtitle="MIN requires the same 40%-of-AMI rents in every neighborhood it covers — rents that sit below both the market and the amount a housing voucher already pays. That gap is the unfunded cost the mandate hands to the developer, and the reason vouchers, not the mandate, are what let some MIN units pencil."
        stat={{
          value: `+${usd(minSafmrGap)}–${usd(maxSafmrGap)}`,
          label:
            "the monthly amount HUD's voucher standard exceeds MIN's 2-bedroom rent cap — in every MIN ZIP",
        }}
      />

      <PageSection heading="One rent cap, every neighborhood">
        <p className="text-gray-700 mb-4">
          MIN requires 20% of units at 40% of Area Median Income, and the rent
          limits are set citywide — the same dollar figure in Frankford as in
          University City:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard value={usd(MIN_RENTS.br0)} label="Studio" detail="40% AMI gross rent" />
          <StatCard value={usd(MIN_RENTS.br1)} label="1 Bedroom" detail="40% AMI gross rent" />
          <StatCard value={usd(MIN_RENTS.br2)} label="2 Bedroom" detail="40% AMI gross rent" />
          <StatCard value={usd(MIN_RENTS.br3)} label="3 Bedroom" detail="40% AMI gross rent" />
        </div>
        <p className="text-gray-700">
          A landlord elsewhere in the same ZIP can rent that 2-bedroom at market —
          or accept a housing voucher and collect HUD&rsquo;s payment standard. The
          chart below puts all three side by side for the ZIP codes where
          MIN&rsquo;s developments actually sit. The red line is MIN&rsquo;s{" "}
          {usd(MIN_RENTS.br2)} cap. Both bars clear it everywhere.
        </p>
      </PageSection>

      <PageSection background="cream" heading="2-bedroom rent: what MIN allows vs. what a voucher pays vs. the market">
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <ResponsiveContainer width="100%" height={430}>
            <BarChart data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 70 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="hood"
                angle={-35}
                textAnchor="end"
                interval={0}
                height={80}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                tickFormatter={(v) => `$${v}`}
                tick={{ fontSize: 11 }}
                domain={[0, 2600]}
              />
              <Tooltip formatter={(v: number) => usd(v)} />
              <Legend wrapperStyle={{ paddingTop: 8 }} />
              <ReferenceLine
                y={MIN_RENTS.br2}
                stroke="#c0392b"
                strokeWidth={2}
                strokeDasharray="5 4"
                label={{
                  value: `MIN 2BR cap ${usd(MIN_RENTS.br2)}`,
                  position: "insideTopRight",
                  fill: "#c0392b",
                  fontSize: 11,
                  fontWeight: 700,
                }}
              />
              <Bar dataKey="voucher" name="Voucher pays (HUD SAFMR)" fill="#16a34a" radius={[3, 3, 0, 0]} />
              <Bar dataKey="marketBlended" name="Zillow market (blended index)" fill="#93c5fd" radius={[3, 3, 0, 0]} />
              <Bar dataKey="market2br" name="Zillow 2BR (upper est.)" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Sorted by the voucher-vs-MIN gap. SAFMR and MIN rents are official and
          bedroom-specific. The true 2-bedroom market sits between the two Zillow
          columns (the blended index understates a 2BR; the ×900-sqft estimate
          overstates it) — and the voucher standard lands inside or above that band,
          which is the point: HUD is not paying below market to reach these rents.
        </p>
      </PageSection>

      <PageSection heading="Why vouchers — not the mandate — make MIN units pencil">
        <Callout variant="warning" title="The voucher pays more than MIN's cap in every MIN ZIP">
          <p>
            A Housing Choice Voucher pays the landlord HUD&rsquo;s payment standard,
            not the tenant&rsquo;s capped share. That standard runs{" "}
            <strong>{usd(minSafmrGap)} to {usd(maxSafmrGap)} per month above</strong>{" "}
            MIN&rsquo;s {usd(MIN_RENTS.br2)} two-bedroom cap across the ZIPs where MIN
            builds — from Fairhill, its poorest, to Grays Ferry. So a voucher-occupied
            &ldquo;affordable&rdquo; MIN unit isn&rsquo;t below-market to the owner at
            all; the voucher clears the cap and then some. That is the mechanism by
            which some MIN units become financially workable — a public subsidy doing
            the work the mandate assumes the private market will absorb.
          </p>
        </Callout>
        <Callout variant="info" title="Does HUD overpay? Often, yes — which sharpens the point">
          <p>
            A common landlord observation is that the voucher pays above the going
            rent. The data bears it out: HUD&rsquo;s SAFMR sits <strong>at or above the
            blended Zillow market in {aboveBlended} of these {RENT_GAP_ZIPS.length}{" "}
            MIN ZIPs</strong> (well above it in Fishtown and Grays Ferry). So the
            voucher isn&rsquo;t merely closing a gap up to market — it is often paying
            market-or-better. That reinforces, rather than weakens, the conclusion: the
            affordability in a voucher-occupied MIN unit is delivered by a federal
            subsidy paying full freight, not by the mandate.
          </p>
        </Callout>
      </PageSection>

      <PageSection background="cream" heading="What the mandate costs a developer — and why a voucher erases it">
        <p className="text-gray-700 mb-4">
          Without a voucher, a market-rate developer meeting the mandate forgoes the
          difference between the market rent and MIN&rsquo;s {usd(MIN_RENTS.br2)} cap on
          each affordable 2-bedroom. How large that is depends on the true market rent —
          which sits somewhere between the two Zillow columns above — so it is a range,
          and a narrower one in the lower-cost neighborhoods where MIN mostly builds,
          not a single headline number. We deliberately don&rsquo;t reduce it to one
          figure. The table below shows both the conservative (blended-index) and upper
          (2BR-scaled) market estimates against the cap.
        </p>
        <p className="text-gray-700 mb-4">
          And a voucher tenant erases even that: because HUD pays the SAFMR standard —
          at or above the blended market in most of these ZIPs — the developer collects
          more than the cap, not less. The below-market rent is a cost only where a MIN
          unit is filled at market by an unsubsidized tenant.
        </p>
        <DataTable
          caption="Monthly 2-bedroom rent by MIN ZIP: MIN cap vs. voucher standard (SAFMR) vs. the Zillow market range"
          headers={["ZIP — neighborhood", "MIN cap", "Voucher (SAFMR)", "Market: blended", "Market: 2BR est.", "SAFMR vs. blended mkt"]}
          rows={RENT_GAP_ZIPS.map((z) => [
            `${z.zip} — ${z.hood}`,
            usd(MIN_RENTS.br2),
            usd(z.safmr.br2),
            z.market_allunit ? usd(z.market_allunit) : "—",
            z.market_2br_est ? usd(z.market_2br_est) : "—",
            z.market_allunit
              ? z.safmr.br2 - z.market_allunit >= 0
                ? `+${usd(z.safmr.br2 - z.market_allunit)}`
                : `−${usd(z.market_allunit - z.safmr.br2)}`
              : "—",
          ])}
        />
        <Callout variant="info" title="This is what &ldquo;fund the gap&rdquo; means">
          <p>
            The mandate provides no subsidy of its own. Where a MIN unit is built and
            filled at market without a voucher, the developer absorbs the below-market
            rent; where it pencils, a federal voucher is usually doing the work. Either
            way, a public source is closing the gap — so fund it directly, through the
            AHTF, abatement savings, or PILOT revenue, as Portland did at ~$220k/unit,
            instead of leaving projects to stall. See{" "}
            <a href="/solutions/" className="underline font-semibold">Solutions</a>.
          </p>
        </Callout>
      </PageSection>

      <PageSection background="cream" heading="How high would rents have to go for the mandate to work?">
        <p className="text-gray-700 mb-6">
          An unfunded mandate has no public money, so the market-rate units have to carry the
          affordable ones — and that only pencils once rents clear a threshold set by construction
          cost, not by the neighborhood. Move the dials to see where that self-finance zone lands,
          and how far each MIN neighborhood&rsquo;s current rents sit below it. It is, in the end,
          a bet that rents keep climbing.
        </p>
        <SubsidyDial />
      </PageSection>

      <PageSection heading="Sources">
        <ul className="text-sm text-gray-600 space-y-2 list-disc pl-5">
          <li>{RENT_GAP_META.safmrSource}</li>
          <li>{RENT_GAP_META.minSource}</li>
          <li>{RENT_GAP_META.marketSource}</li>
          <li className="text-gray-500">{RENT_GAP_META.note}</li>
        </ul>
      </PageSection>
    </>
  );
}
