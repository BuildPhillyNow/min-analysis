"use client";

import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";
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
const marketGaps = RENT_GAP_ZIPS.map((z) => z.market_minus_min_2br ?? 0).filter(
  (n) => n > 0,
);
const minMarketGap = Math.min(...marketGaps);
const maxMarketGap = Math.max(...marketGaps);

const chartData = RENT_GAP_ZIPS.map((z) => ({
  hood: z.hood,
  voucher: z.safmr.br2,
  market: z.market_2br_est,
}));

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
              <Bar dataKey="market" name="Market 2BR (est.)" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Sorted by the voucher-vs-MIN gap. SAFMR and MIN rents are official and
          bedroom-specific; the market bar is a Zillow-derived approximation (ZORI
          is all-unit blended), so read it as directional.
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
      </PageSection>

      <PageSection background="cream" heading="The gap the developer eats without a voucher">
        <p className="text-gray-700 mb-4">
          Strip the voucher away and the market rent still towers over MIN&rsquo;s
          cap. For a market-rate developer meeting the mandate with no subsidy, the
          difference between the market 2-bedroom and MIN&rsquo;s {usd(MIN_RENTS.br2)}{" "}
          is roughly <strong>{usd(minMarketGap)} to {usd(maxMarketGap)} per month,
          per affordable unit</strong> — on the order of{" "}
          <strong>$110,000 to $250,000 per unit over a 15-year compliance period</strong>.
          That is the unfunded cost the overlay assigns to the private sector, and the
          reason the math fails for most projects.
        </p>
        <DataTable
          caption="Monthly 2-bedroom rent by MIN ZIP: MIN cap vs. voucher standard (SAFMR) vs. market (est.)"
          headers={["ZIP — neighborhood", "MIN cap", "Voucher (SAFMR)", "vs. MIN", "Market (est.)", "vs. MIN"]}
          rows={RENT_GAP_ZIPS.map((z) => [
            `${z.zip} — ${z.hood}`,
            usd(MIN_RENTS.br2),
            usd(z.safmr.br2),
            `+${usd(z.safmr_minus_min_2br)}`,
            z.market_2br_est ? usd(z.market_2br_est) : "—",
            z.market_minus_min_2br ? `+${usd(z.market_minus_min_2br)}` : "—",
          ])}
        />
        <Callout variant="info" title="This is what &ldquo;fund the gap&rdquo; means">
          <p>
            The market-minus-MIN gap is the subsidy the program never provides.
            Closing it — through the AHTF, abatement savings, or PILOT revenue, as
            Portland did at ~$220k/unit — is what would let a MIN unit get built on
            private financing instead of stalling. See{" "}
            <a href="/solutions/" className="underline font-semibold">Solutions</a>.
          </p>
        </Callout>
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
