import calc from "@/data/generated/min-calculator.json";
import N from "@/data/generated/min-neighborhoods.json";

const fmt = (n: number) => n.toLocaleString("en-US");
const MAX = 2800;
const x = (v: number) => `${(v / MAX) * 100}%`;
const C = { min: "#5c5853", area: "#b9b1a7", fresh: "#931010", band: "#5B7FA6" };

/**
 * The rent gap's three rungs, by ZIP: MIN's rent, the ZIP's typical rent today (Zillow's index, all rentals), and a new
 * 2-bedroom's market rent (the index times BPN's new-building factor). The gap is the distance from the first to the
 * last. Same numbers as the table under it.
 */
export const RentRungsChart = () => {
  const two = calc.newBuildingRent.two_br as Record<string, number>;
  const zips = [...calc.zips].sort((a, b) => two[b.zip] - two[a.zip]);
  const a = N.afford2;
  const be = calc.breakEven.two_br;
  const clear = zips.filter((z) => two[z.zip] >= be.low);
  return (
    <div className="bpn-card my-4">
      <div className="text-sm font-semibold text-gray-700">Where the gap comes from, by ZIP code</div>
      <div className="text-xs text-bpn-muted mb-3">
        MIN&rsquo;s rent for a 2-bedroom, the ZIP&rsquo;s typical rent today, and a new 2-bedroom&rsquo;s market rent, a month
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_64px] sm:grid-cols-[170px_minmax(0,1fr)_64px] gap-x-3 gap-y-1 sm:gap-y-3 items-center text-xs">
        {zips.map((z) => {
          const fresh = two[z.zip];
          return (
            <div key={z.zip} className="contents">
              <span className="col-span-2 sm:col-span-1 text-gray-900 mt-2 sm:mt-0">
                <b>{z.zip}</b> <span className="text-gray-600">{z.hood}</span>
              </span>
              <div className="relative h-4">
                <div className="absolute inset-y-0 rounded-sm" style={{ left: x(be.low), width: `calc(${x(be.high)} - ${x(be.low)})`, background: C.band, opacity: 0.22 }} />
                <div className="absolute top-[7px] h-[2px]" style={{ left: x(a), width: `calc(${x(z.zori)} - ${x(a)})`, background: C.area }} />
                <div className="absolute top-[7px] h-[2px]" style={{ left: x(z.zori), width: `calc(${x(fresh)} - ${x(z.zori)})`, background: C.fresh }} />
                {[[a, C.min], [z.zori, C.area], [fresh, C.fresh]].map(([v, c]) => (
                  <span key={String(c)} className="absolute top-[3px] w-2.5 h-2.5 -ml-[5px] rounded-full" style={{ left: x(v as number), background: c as string }} />
                ))}
              </div>
              <span className="text-right whitespace-nowrap"><b className="text-min-red">${fmt(fresh - a)}</b></span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-600 mt-3">
        <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: C.min }} />MIN rent, ${fmt(a)}</span>
        <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: C.area }} />Typical rent in the ZIP (Zillow, {calc.zoriMonth})</span>
        <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: C.fresh }} />New 2-bedroom at market (× {calc.newBuildingFactor.two_br})</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-2.5 rounded-sm" style={{ background: C.band, opacity: 0.35 }} />Break-even rent for a new 2-bedroom, ${fmt(be.low)} to ${fmt(be.high)}</span>
        <span>Right: gap a month</span>
      </div>
      <p className="text-xs text-gray-600 mt-3">
        Break-even is the market rent at which a new building with no affordable homes reaches a 6.0% yield on cost in BPN&rsquo;s
        pro forma, at the low and high land price. At the new-building rent, {clear.length} of the {zips.length} ZIP codes
        ({clear.map((z) => z.hood).join(", ")}) reach it.{" "}
        It is a floor: MIN&rsquo;s affordable homes or its fee, and a lender&rsquo;s required return, would push it up. It is a model
        of one kind of building (a 75,000 sq ft wood-frame mid-rise on a CMX-3 lot), not a count of what has been built. <a href="/data/#calculator" className="underline">Every assumption is listed under the rent calculator</a>.
      </p>
    </div>
  );
};
