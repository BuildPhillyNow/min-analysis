import fin from "@/data/generated/financing-by-year.json";

/**
 * Homes in zoning permits for projects of 10+ homes inside MIN's current boundary, by calendar year of the zoning
 * permit, stacked by financing (analysis/financing_by_year.py). Plain HTML/CSS columns so it reads on a phone.
 */

const COLORS: Record<string, string> = {
  "Market rate": "#8a847c",
  "Voluntary bonus": "#00844D",
  "MIN-compliant": "#931010",
  "Tax credit or nonprofit": "#3566B0",
};
const fmt = (n: number) => Math.round(n).toLocaleString();

export const FinancingByYearChart = () => {
  const cats = fin.categories as (keyof typeof fin.homes)[];
  const totals = fin.years.map((_, i) => cats.reduce((s, c) => s + fin.homes[c][i], 0));
  const max = Math.max(...totals);
  const lastYear = fin.years[fin.years.length - 1];
  return (
    <div className="bpn-card">
      <div className="text-sm font-semibold text-gray-700 mb-1">
        Homes in zoning permits for projects of 10+ homes inside MIN, by year of the zoning permit and how they are financed
      </div>
      <div className="text-xs text-bpn-muted mb-4">Today&rsquo;s MIN boundary. MIN took effect July 18, 2022. {lastYear} runs to {fin.asOf}.</div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mb-4 text-xs text-gray-700">
        {cats.map((c) => (
          <span key={c} className="inline-flex items-center gap-1.5">
            <i className="inline-block w-3 h-3" style={{ background: COLORS[c] }} />
            {c}
          </span>
        ))}
      </div>
      <div className="flex items-end gap-1 sm:gap-2 h-56">
        {fin.years.map((y, i) => (
          <div key={y} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
            <span className="text-[10px] sm:text-xs font-semibold text-gray-800 mb-1">{fmt(totals[i])}</span>
            <div className="w-full flex flex-col-reverse" style={{ height: `${(totals[i] / max) * 85}%` }}>
              {cats.map((c) => (fin.homes[c][i] > 0 ? (
                <div key={c} title={`${c}: ${fmt(fin.homes[c][i])} homes`}
                  style={{ height: `${(fin.homes[c][i] / Math.max(totals[i], 1)) * 100}%`, background: COLORS[c] }} />
              ) : null))}
            </div>
            <span className={`text-[10px] sm:text-xs mt-1 ${y >= 2022 ? "font-bold text-min-red" : "text-bpn-muted"}`}>
              {y === 2022 ? "2022" : `’${String(y).slice(2)}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
