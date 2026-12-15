"use client";

import { useState } from "react";
import calc from "@/data/generated/min-calculator.json";

/**
 * "How high would rents need to go?" — the self-finance zone, by bedroom size.
 *
 * An unfunded IZ mandate has no public money; the market-rate units must carry the
 * affordable discount. A project self-finances when its blended rent clears the break-even
 * rent BE:  (1−s)·M + s·min(affRent, M) ≥ BE.  Solving for M gives the self-finance line:
 * (BE − s·affRent)/(1−s) where the affordability cap binds (affRent < BE), and simply BE where
 * it does not.
 *
 * BE is the rent a new building needs, by unit size, from BPN's pro forma (outputs only, in
 * min-calculator.json), shown as a BAND across a range of land costs. Affordable rents are the City's
 * 2026 gross limits for the chosen AMI less a utility allowance. Market rents are what a new building of
 * that unit size would rent for in each ZIP. One typical building, so a band, not a forecast for any site.
 */

type Bedroom = "studio" | "one_br" | "two_br";
const BEDROOMS: { id: Bedroom; label: string }[] = [
  { id: "studio", label: "Studio" },
  { id: "one_br", label: "1 bedroom" },
  { id: "two_br", label: "2 bedroom" },
];

const MIN_SETASIDE = 20;
const MIN_AMI = 40;
const MAXRENT = 3600;

const usd = (n: number) => `$${Math.round(n).toLocaleString()}`;
const affordableRent = (bed: Bedroom, ami: number) =>
  Math.round(((calc.cityGross40[bed] * ami) / 40) * (1 - calc.utilityAllowance));
const selfFinanceRent = (s: number, aff: number, be: number) => {
  // Non-binding (affordable rent ≥ break-even): the project just needs to clear break-even.
  if (aff >= be) return be;
  // Binding: the market-rate units must carry the affordable discount.
  return (be - s * aff) / (1 - s);
};

export const SubsidyDial = () => {
  const [bed, setBed] = useState<Bedroom>("two_br");
  const [ami, setAmi] = useState(MIN_AMI);
  const [setAside, setSetAside] = useState(MIN_SETASIDE);

  const s = setAside / 100;
  const aff = affordableRent(bed, ami);
  const be = calc.breakEven[bed];
  const thrLow = selfFinanceRent(s, aff, be.low);
  const thrHigh = selfFinanceRent(s, aff, be.high);
  const lowPct = Math.max(0, Math.min((thrLow / MAXRENT) * 100, 100));
  const highPct = Math.max(0, Math.min((thrHigh / MAXRENT) * 100, 100));
  const bedLabel = BEDROOMS.find((b) => b.id === bed)!.label.toLowerCase();

  // Subsidy that would close the gap: what a new unit of this size rents for in the average MIN
  // neighborhood, against the affordable rent at each depth. Follows the unit-size and depth dials.
  const newRents = Object.values(calc.newBuildingRent[bed]);
  const avgNew = Math.round(newRents.reduce((sum, v) => sum + v, 0) / newRents.length);
  const subsidyAt = (level: number) => Math.max(avgNew - affordableRent(bed, level), 0);
  const subsidy = subsidyAt(ami);

  const rows = calc.zips
    .map((z) => ({ hood: z.hood, rent: calc.newBuildingRent[bed][z.zip as keyof (typeof calc.newBuildingRent)[Bedroom]] }))
    .sort((a, b) => b.rent - a.rent)
    .map((r) => {
      const state = r.rent >= thrHigh ? "clears" : r.rent >= thrLow ? "borderline" : "short";
      const gap = Math.max(thrLow - r.rent, 0);
      return { ...r, state, gap, pct: r.rent ? (gap / r.rent) * 100 : 0 };
    });
  const nClears = rows.filter((r) => r.state === "clears").length;
  const nBorder = rows.filter((r) => r.state === "borderline").length;
  const nShort = rows.filter((r) => r.state === "short").length;
  const isMIN = ami === MIN_AMI && setAside === MIN_SETASIDE;
  // Above this AMI the affordable rent meets/exceeds break-even: the cap stops binding and the line pins to BE.
  const nonBinding = aff >= be.high;

  const barColor = (st: string) =>
    st === "clears" ? "bg-bpn-green/80" : st === "borderline" ? "bg-bpn-ochre/80" : "bg-min-red/70";

  return (
    <div className="bpn-card !p-0 !pb-10 overflow-hidden">
      <div className="px-6 pt-5 pb-3">
        <h3 className="font-(family-name:--font-display) text-xl text-bpn-ink">
          How high would rents have to go for the mandate to work?
        </h3>
        <p className="text-bpn-muted text-sm mt-1">
          With no public subsidy, an inclusionary mandate covers its costs only once market rents reach the{" "}
          <span className="text-bpn-ink font-semibold">self-finance zone</span>, where the market-rate
          units can carry the affordable ones. The dials set the mandate: which unit size, how deep, how many.
          The bars are what a new building would rent for in each neighborhood, and they don&rsquo;t move
          with the mandate.
        </p>
      </div>

      <div className="px-6 pt-5 pb-4 grid sm:grid-cols-3 gap-x-6 gap-y-4 border-b border-bpn-border">
        <div>
          <label className="flex justify-between text-sm font-semibold text-gray-700 mb-2">
            <span>Unit size</span>
          </label>
          <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden" role="group" aria-label="Unit size">
            {BEDROOMS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBed(b.id)}
                aria-pressed={bed === b.id}
                className={`px-3 py-1.5 text-sm font-medium ${
                  bed === b.id ? "bg-min-red text-white" : "bg-bpn-card text-bpn-ink hover:bg-bpn-cream"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="flex justify-between text-sm font-semibold text-gray-700 mb-2">
            <span>Depth of affordability</span>
            <span className="text-min-red">{ami}% AMI{ami === MIN_AMI ? " · MIN" : ""}</span>
          </label>
          <input type="range" min={30} max={150} step={5} value={ami}
            onChange={(e) => setAmi(Number(e.target.value))} className="w-full accent-min-red" />
          <div className="text-xs text-bpn-muted mt-1">Mandate depth &middot; 40% = MIN&rsquo;s target &middot; 80&ndash;120% = workforce</div>
        </div>
        <div>
          <label className="flex justify-between text-sm font-semibold text-gray-700 mb-2">
            <span>Share of units required affordable</span>
            <span className="text-min-red">{setAside}%{setAside === MIN_SETASIDE ? " · MIN" : ""}</span>
          </label>
          <input type="range" min={0} max={25} step={1} value={setAside}
            onChange={(e) => setSetAside(Number(e.target.value))} className="w-full accent-min-red" />
        </div>
      </div>

      <div className="px-6 py-3 bg-bpn-cream/70 text-sm">
        <span className="font-bold text-gray-900">
          {isMIN ? "MIN today (20% @ 40% AMI):" : `At ${setAside}% @ ${ami}% AMI:`}
        </span>{" "}
        an unfunded mandate self-finances only where a new {bedLabel} rents for about{" "}
        <strong className="text-min-red">{usd(thrLow)}&ndash;{usd(thrHigh)}/mo</strong> (it varies with land
        cost), against an affordable {bedLabel} rent of {usd(aff)}.{" "}
        <strong>{nClears}</strong> of {rows.length} neighborhoods clear it outright,{" "}
        <strong>{nBorder}</strong> are borderline, <strong>{nShort}</strong> fall short.
      </div>

      {nonBinding && (
        <div className="px-6 pb-3 -mt-1 bg-bpn-cream/70 text-xs text-bpn-muted">
          At {ami}% AMI the required rent already meets a developer&rsquo;s break-even, so the mandate no
          longer discounts anything, and the zone is now plain market-rate feasibility. Neighborhoods still
          short of it are limited by rents rather than the mandate: their market rents don&rsquo;t cover new
          construction even with no requirement.
        </div>
      )}

      <div className="px-4 sm:px-6 py-5 space-y-2">
        {rows.map((r) => (
          <div key={r.hood} className="flex items-center gap-2 sm:gap-3">
            <div className="w-20 sm:w-32 shrink-0 text-xs sm:text-sm text-gray-700 truncate">{r.hood}</div>
            <div className="flex-1 h-6 sm:h-7 rounded bg-bpn-border/60 relative overflow-hidden">
              <div className="absolute top-0 bottom-0 bg-gray-300/50 border-x border-gray-400/60"
                style={{ left: `${lowPct}%`, width: `${Math.max(highPct - lowPct, 0)}%` }} />
              <div className={`h-full rounded ${barColor(r.state)} relative`}
                style={{ width: `${Math.min((r.rent / MAXRENT) * 100, 100)}%` }} />
            </div>
            <div className="w-12 sm:w-16 shrink-0 text-right text-xs sm:text-sm font-semibold text-gray-700">{usd(r.rent)}</div>
            <div className="hidden sm:block w-32 shrink-0 text-right text-xs">
              {r.state === "clears" ? (
                <span className="text-bpn-green font-bold">✓ breaks even</span>
              ) : r.state === "borderline" ? (
                <span className="text-bpn-ochre-dark font-semibold">borderline</span>
              ) : (
                <span className="text-min-red">+{usd(r.gap)} <span className="text-bpn-muted">(+{r.pct.toFixed(0)}%)</span></span>
              )}
            </div>
          </div>
        ))}
        {/* mobile-only color key (the status column is hidden below sm) */}
        <div className="flex sm:hidden flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] text-bpn-muted">
          <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-bpn-green/80" /> breaks even</span>
          <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-bpn-ochre/80" /> borderline</span>
          <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-sm bg-min-red/70" /> falls short</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 pt-1 text-xs text-bpn-muted">
          <div className="w-20 sm:w-32 shrink-0" />
          <div className="flex-1 flex items-center gap-2">
            <span className="inline-block w-6 h-3 bg-gray-300/60 border-x border-gray-400/60" /> self-finance zone ≈ {usd(thrLow)}&ndash;{usd(thrHigh)}/mo ({bedLabel})
          </div>
        </div>
      </div>

      <div className="px-6 pb-4">
        <div className="rounded-md border border-bpn-border bg-bpn-cream/50 px-4 py-3">
          <div className="text-sm font-semibold text-gray-800">
            What it would cost to fund it instead: about{" "}
            <span className="text-min-red">{subsidy > 0 ? usd(subsidy) : "about $0"} a month</span>
            {subsidy > 0 && <span className="text-min-red"> ({usd(subsidy * 12)} a year)</span>} per
            affordable {bedLabel}
          </div>
          <div className="text-xs text-bpn-muted mt-1">
            A new {bedLabel} rents for about {usd(avgNew)} in the average MIN neighborhood; the affordable rent at{" "}
            {ami}% AMI is {usd(aff)}. The gap is the subsidy a funded program would pay.
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3 text-center">
            {[40, 50, 60, 80].map((level) => (
              <div key={level} className={`rounded-md px-2 py-1.5 ${level === ami ? "bg-min-red-light border border-min-red/25" : "bg-gray-50"}`}>
                <div className="text-[11px] text-bpn-muted">{level}% AMI{level === MIN_AMI ? " · MIN" : ""}</div>
                <div className="text-sm font-bold text-gray-800">{subsidyAt(level) > 0 ? usd(subsidyAt(level)) : "$0"}<span className="text-[10px] font-normal text-bpn-muted">/mo</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 pb-5">
        <div className="rounded-lg bg-min-red-light border border-min-red/25 px-4 py-2.5 text-sm text-gray-700">
          MIN assumes <strong>high and rising rents.</strong>{" "}
          {isMIN
            ? `At its real settings (20% @ 40% AMI), ${nClears} of ${rows.length} neighborhoods clear the zone for a ${bedLabel}.`
            : "Move the dials back to 20% @ 40% AMI to see MIN's real settings."}{" "}
          The mandate is a bet that these neighborhoods keep climbing toward the rents new buildings need;
          if rents stall, it stops producing.
        </div>
        <div className="rounded-lg bg-bpn-card border border-bpn-border px-4 py-2.5 text-sm text-gray-700 mt-3">
          <strong>Then how did four buildings provide MIN units?</strong> They had help the mandate itself does not
          give. The first leased all five of its affordable homes to housing voucher holders; a voucher can pay more
          than MIN&rsquo;s rent cap, and in all eight MIN ZIP codes studied here the federal payment standard is above it. Two others
          used the voluntary density bonus, whose extra floor area adds market-rate homes. All four are small, 33 or fewer
          homes each, and two are conversions of existing buildings, which skip much of the land and construction cost of
          the new building modeled here.
        </div>
        <p className="text-xs text-bpn-muted mt-3">
          Model estimate, one typical building. The self-finance zone is the rent at which a new mid-rise, priced
          by BPN&rsquo;s pro forma, reaches the return it needs to be built (the model&rsquo;s &ldquo;pencils&rdquo; line),
          across a range of land costs; the market-rate units carry the affordable discount. Land is the part
          that varies by neighborhood, and it rises with rents, so one band runs generous to the mandate in the
          priciest areas. Neighborhood rents are Zillow&rsquo;s {calc.zoriMonth} rent index by ZIP, adjusted to what
          a new building of that unit size would rent for. Affordable rents are the City&rsquo;s 2026 gross limits for the
          chosen AMI (MIN: 40%) less a 10% utility allowance. The &ldquo;pencils&rdquo; line is a 6.0% yield on cost,
          below the model&rsquo;s 6.46% exit cap rate, so a lender may want more:{" "}
          <strong>the rents shown are a floor</strong>, and even neighborhoods that clear the zone may not attract
          financing.{" "}
          <a href="/data/#calculator" className="underline text-bpn-green-dark">Every assumption behind the model</a>.
        </p>
      </div>
    </div>
  );
};
