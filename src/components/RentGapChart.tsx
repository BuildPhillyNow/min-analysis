"use client";

import { useState } from "react";
import { RENT_GAP_ZIPS, MIN_RENTS } from "@/data/rent-gap";
import calc from "@/data/generated/min-calculator.json";

/**
 * Rent-gap "dumbbell" — one row per MIN ZIP. MIN's 40%-AMI 2BR cap is a flat
 * anchor on the left; each row shows how far the voucher standard and market
 * rent sit ABOVE it. The distance is the point: the subsidy (voucher) or margin
 * (market) that has to fill the gap the mandate leaves. Replaces a grouped bar
 * chart whose horizontal cap line read as clutter behind 30 bars.
 */

const usd = (n: number) => `$${Math.round(n).toLocaleString()}`;

const SIZES = [
  { id: "studio", label: "Studio", key: "br0" },
  { id: "one_br", label: "1-bedroom", key: "br1" },
  { id: "two_br", label: "2-bedroom", key: "br2" },
] as const;

const SCALE_MIN = 0;
const SCALE_MAX = 3000;
const pct = (v: number) => ((v - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
const TICKS = Array.from({ length: SCALE_MAX / 500 + 1 }, (_, i) => i * 500);

const Dot = ({ v, color, title }: { v: number; color: string; title: string }) => (
  <div
    title={`${title}: ${usd(v)}`}
    className="absolute top-1/2 w-3 h-3 rounded-full border-2 border-white shadow-sm -translate-x-1/2 -translate-y-1/2 z-10"
    style={{ left: `${pct(v)}%`, background: color }}
  />
);

export const RentGapChart = () => {
  const [sizeId, setSizeId] = useState<(typeof SIZES)[number]["id"]>("two_br");
  const size = SIZES.find((x) => x.id === sizeId)!;
  const CAP = MIN_RENTS[size.key];
  const rows = [...RENT_GAP_ZIPS]
    .map((z) => ({
      hood: z.hood,
      voucher: z.safmr[size.key],
      market: (calc.newBuildingRent[sizeId] as Record<string, number>)[z.zip] ?? 0,
    }))
    .filter((r) => r.market > 0)
    .sort((a, b) => b.market - a.market);
  const capPct = pct(CAP);
  return (
    <div className="bpn-card mb-6">
      <div className="text-sm font-semibold text-bpn-ink mb-1">
        {size.label} rent by MIN ZIP: how far the voucher and market sit above MIN&rsquo;s cap
      </div>
      <div className="flex gap-2 mb-3">
        {SIZES.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setSizeId(x.id)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${x.id === sizeId ? "bg-min-red text-white border-min-red" : "bg-white text-bpn-muted border-bpn-border"}`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-bpn-muted mb-4">
        <span className="flex items-center gap-1"><i className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: "#931010" }} /> MIN 40%-AMI cap ({usd(CAP)}, citywide)</span>
        <span className="flex items-center gap-1"><i className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: "#00844D" }} /> Voucher standard (HUD SAFMR)</span>
        <span className="flex items-center gap-1"><i className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: "#3566B0" }} /> New-building {size.label.toLowerCase()} rent (Zillow-based est.)</span>
      </div>

      {/* rows: grid columns [label | track | value], gap-3. The flat cap guide is
          one line positioned by the same track geometry the dots use. */}
      <div className="relative">
        <div className="absolute top-0 bottom-0 border-l-2 border-dashed border-min-red/40 z-0"
          style={{ left: `calc(8.75rem + (100% - 13rem) * ${capPct / 100})` }} />

        <div className="space-y-2.5">
          {rows.map((r) => (
            <div key={r.hood} className="grid items-center gap-3" style={{ gridTemplateColumns: "8rem 1fr 3.5rem" }}>
              <div className="text-sm text-bpn-ink text-right">{r.hood}</div>
              <div className="relative h-5">
                {/* base: $0 → cap (rent the tenant actually pays at the cap) */}
                <div className="absolute top-1/2 h-0.5 bg-min-red/20 -translate-y-1/2"
                  style={{ left: 0, width: `${capPct}%` }} />
                {/* gap segment: cap → market */}
                <div className="absolute top-1/2 h-0.5 bg-[#d8d4cf] -translate-y-1/2"
                  style={{ left: `${capPct}%`, width: `${Math.max(pct(r.market) - capPct, 0)}%` }} />
                <Dot v={CAP} color="#931010" title="MIN cap" />
                <Dot v={r.voucher} color="#00844D" title="Voucher" />
                <Dot v={r.market} color="#3566B0" title="New-building rent" />
              </div>
              <div className="text-right text-sm font-semibold text-bpn-ink">{usd(r.market)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* x-axis ticks */}
      <div className="grid items-center gap-3 mt-1 text-[10px] text-bpn-muted" style={{ gridTemplateColumns: "8rem 1fr 3.5rem" }}>
        <div />
        <div className="relative h-4">
          {TICKS.map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: `${pct(t)}%` }}>{usd(t)}</span>
          ))}
        </div>
        <div />
      </div>

      <p className="text-xs text-bpn-muted mt-3">
        In every ZIP code shown and for every unit size, the voucher standard (green) is above MIN&rsquo;s rent
        cap (red), so a voucher holder&rsquo;s unit can earn more than the cap. The distance from the red cap to the
        blue new-building rent is the discount the market-rate units must cover when no voucher is used.
      </p>
    </div>
  );
};
