import N from "@/data/generated/min-neighborhoods.json";

const fmt = (n: number) => n.toLocaleString("en-US");

/** Scale for the rent bars: a little past the highest new-building rent. */
const RENT_MAX = 2800;
const pct = (v: number) => `${(v / RENT_MAX) * 100}%`;

/**
 * Rent ladder by neighborhood: a new 2-bedroom's market rent, split into the rent MIN allows and the gap the developer
 * covers, next to homes in zoning permits for 10+ home projects before MIN and under it. Neighborhoods with at least
 * N.showMinBefore projects in either period. Data: analysis/neighborhoods.py; method on the Data page.
 */
export const NeighborhoodChart = () => {
  const rows = N.rows.filter((r) => r.rent2 && Math.max(r.projectsBefore, r.projectsUnder) >= N.showMinBefore);
  return (
    <div className="bpn-card">
      <div className="text-sm font-semibold text-gray-700">
        What MIN asks per affordable 2-bedroom, and what happened to building, by neighborhood
      </div>
      <div className="text-xs text-bpn-muted mb-3">
        Bar: market rent for a new 2-bedroom, split into MIN&rsquo;s rent and the gap the developer covers each month.
        Right: homes in zoning permits for projects of 10+, {N.periods.before} against {N.periods.under}.
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-700 mb-3">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-[#cfc8bf]" />MIN rent, ${fmt(N.afford2)}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm bg-[#931010]" />Gap the developer covers
        </span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_88px] sm:grid-cols-[120px_minmax(0,1fr)_110px] gap-x-3 gap-y-1 sm:gap-y-2.5 items-center">
        <span className="hidden sm:block" />
        <span className="hidden sm:block text-[11px] text-gray-500">New 2-bedroom rent a month</span>
        <span className="hidden sm:block text-[11px] text-gray-500 text-right">Homes zoned, before → under MIN</span>
        {rows.map((r) => (
          <div key={r.name} className="contents">
            <span className="col-span-2 sm:col-span-1 text-sm font-semibold text-gray-900 mt-2 sm:mt-0">{r.name}</span>
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-4 shrink-0" style={{ width: pct(r.rent2!) }}>
                <div className="bg-[#cfc8bf]" style={{ width: `${(N.afford2 / r.rent2!) * 100}%` }} />
                <div className="bg-[#931010] flex-1" />
              </div>
              <span className="text-xs whitespace-nowrap">
                <b className="text-min-red">${fmt(r.gap2!)}</b>
              </span>
            </div>
            <span className="text-xs text-right whitespace-nowrap text-gray-700">
              {fmt(r.homesBefore)} → <b className={r.homesUnder < r.homesBefore ? "text-min-red" : "text-gray-900"}>{fmt(r.homesUnder)}</b>
            </span>
          </div>
        ))}
      </div>
      <div className="text-xs text-bpn-muted mt-4">
        Comparable areas lost {Math.abs(Math.round(N.comparison.homesChg))}% of homes in zoning permits over the same
        years. Plain counts; most neighborhoods have too few projects for a statistical range. Market rent is the
        neighborhood&rsquo;s main ZIP (Zillow) adjusted to a new 2-bedroom; MIN&rsquo;s rent is the City&rsquo;s 40% of
        area median income limit less utilities.{" "}
        <a href="/data/#rent-gap" className="underline">Every step and source</a>.
      </div>
    </div>
  );
};
