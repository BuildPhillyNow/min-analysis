"use client";

import { useState } from "react";
import calc from "@/data/generated/min-calculator.json";

/**
 * The self-finance test for a new studio, 1-bedroom or 2-bedroom at each depth of affordability (share of the area
 * median income) and each affordable share: the rent the building needs for the mandate to pay for itself with no
 * subsidy, as a range across land costs, and how many of the eight MIN ZIP codes a new unit of that size reaches the
 * low end in. Same arithmetic as the dial above it (SubsidyDial.tsx). One typical building, not a forecast for any site.
 */
type Bed = "studio" | "one_br" | "two_br";

const BEDS: { id: Bed; label: string }[] = [
  { id: "studio", label: "Studio" },
  { id: "one_br", label: "1 bedroom" },
  { id: "two_br", label: "2 bedrooms" },
];
const AMIS = [40, 50, 60, 70, 80];
const SHARES = [10, 15, 20];
const MIN_AMI = 40;
const MIN_SHARE = 20;

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const affordableRent = (bed: Bed, ami: number) =>
  Math.round(((calc.cityGross40[bed] * ami) / 40) * (1 - calc.utilityAllowance));
const selfFinance = (share: number, aff: number, breakEven: number) =>
  aff >= breakEven ? breakEven : (breakEven - (share / 100) * aff) / (1 - share / 100);

export const SelfFinanceTable = () => {
  const [bed, setBed] = useState<Bed>("two_br");
  const rents = Object.values(calc.newBuildingRent[bed]) as number[];
  const avgNew = Math.round(rents.reduce((a, v) => a + v, 0) / rents.length);
  const label = BEDS.find((b) => b.id === bed)!.label.toLowerCase();

  const cell = (ami: number, share: number) => {
    const aff = affordableRent(bed, ami);
    const low = selfFinance(share, aff, calc.breakEven[bed].low);
    const high = selfFinance(share, aff, calc.breakEven[bed].high);
    return { low, high, reach: rents.filter((r) => r >= low).length };
  };

  return (
    <div className="bpn-card mt-6 overflow-x-auto">
      <div className="text-sm font-semibold text-bpn-ink">
        What a new {label} has to rent for, by depth of affordability and affordable share
      </div>
      <div className="flex gap-2 my-3" role="group" aria-label="Unit size">
        {BEDS.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBed(b.id)}
            aria-pressed={bed === b.id}
            className={`rounded-md border px-3 py-1 text-xs font-semibold ${
              bed === b.id ? "bg-bpn-green text-white border-bpn-green" : "bg-white text-bpn-ink border-bpn-border"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>
      <div className="text-xs text-bpn-muted mb-3">
        Rent a month at which the building pays for its affordable homes with no subsidy, across land costs. Under each
        range: how many of the {rents.length} MIN ZIP codes a new {label} reaches the low end in (the average new {label}{" "}
        rents for {usd(avgNew)}).
      </div>
      <table className="w-full text-[13px] min-w-[520px] border-collapse">
        <thead>
          <tr className="text-left text-bpn-muted text-[11px] uppercase tracking-wide">
            <th className="py-1.5 pr-3 font-semibold">Affordable at</th>
            <th className="py-1.5 pr-3 font-semibold">Affordable rent</th>
            {SHARES.map((s) => (
              <th key={s} className="py-1.5 pr-3 font-semibold">{s}% affordable</th>
            ))}
            <th className="py-1.5 font-semibold">Gap to fund, per home</th>
          </tr>
        </thead>
        <tbody>
          {AMIS.map((ami) => (
            <tr key={ami} className="border-t border-bpn-border/70 align-top">
              <td className="py-2 pr-3 font-semibold text-bpn-ink">{ami}% AMI</td>
              <td className="py-2 pr-3">{usd(affordableRent(bed, ami))}</td>
              {SHARES.map((s) => {
                const c = cell(ami, s);
                const isMin = ami === MIN_AMI && s === MIN_SHARE;
                return (
                  <td key={s} className={`py-2 pr-3 ${isMin ? "bg-min-red-light font-semibold text-min-red" : ""}`}>
                    {usd(c.low)}&ndash;{usd(c.high)}
                    <div className="text-[11px] font-normal text-bpn-muted">
                      {c.reach} of {rents.length} ZIPs{isMin ? " · MIN" : ""}
                    </div>
                  </td>
                );
              })}
              <td className="py-2">{usd(Math.max(avgNew - affordableRent(bed, ami), 0))} a month</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-xs text-bpn-muted mt-3">
        MIN is 20% of homes at 40%. The voluntary bonus asks for 10% at 50% or 60%, and adds floor area on top, which this
        table does not count. Gap to fund: the average new {label}&rsquo;s rent less the affordable rent. Model estimate
        for one typical building.
      </div>
    </div>
  );
};
