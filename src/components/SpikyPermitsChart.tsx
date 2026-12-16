import S from "@/data/generated/min-spiky.json";

/**
 * Homes in zoning permits for 10+ home projects by quarter, inside MIN and in the comparable areas, July 2016 to
 * September 2026. Shows how uneven the decline is: each quarter is a handful of projects, so one large project moves a
 * bar and a quarter can fall to zero. Data: analysis/build_spiky.py.
 */
const W = 640;
const L = 38;
const R = 8;
const PANEL = 110;
const TOP = 36;
const N = S.quarters.length;
const BW = (W - L - R) / N;
const MIN_IDX = S.quarters.indexOf(S.minQuarter);
const fmt = (n: number) => n.toLocaleString("en-US");

const quarterLabel = (q: string) => `Q${q.slice(-1)} ${q.slice(0, 4)}`;

const Panel = ({ k, title, top, under }: { k: "inside" | "comparable"; title: string; top: number; under: string }) => {
  const g = S.groups[k];
  const max = Math.ceil(Math.max(...g.homes) / 500) * 500;
  const h = (n: number) => (n / max) * PANEL;
  const base = top + PANEL;
  return (
    <g>
      <text x={L} y={top - 10} fontSize={12} fontWeight={700} fill="#1a1a1a">{title}</text>
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={base - h(v)} y2={base - h(v)} stroke="#e7e2db" strokeWidth={1} />
          <text x={L - 4} y={base - h(v) + 3} fontSize={9} textAnchor="end" fill="#6b665f">{fmt(v)}</text>
        </g>
      ))}
      {g.homes.map((n, i) => (
        <rect key={S.quarters[i]} x={L + i * BW + 1.2} y={base - h(n)} width={BW - 2.4} height={h(n)}
          fill={i >= MIN_IDX ? under : "#D8D2CA"} />
      ))}
      <line x1={L} x2={W - R} y1={base} y2={base} stroke="#8d877f" strokeWidth={1} />
      <line x1={L + MIN_IDX * BW} x2={L + MIN_IDX * BW} y1={top - 4} y2={base + 14} stroke="#1a1a1a" strokeWidth={1} strokeDasharray="3 3" />
    </g>
  );
};

const quartersUnder = (k: "inside" | "comparable", from: number, to: number, limit: number) =>
  S.groups[k].homes.slice(from, to).filter((n) => n < limit).length;

export const SpikyPermitsChart = () => {
  const gi = S.groups.inside;
  const zeroIdx = gi.homes.indexOf(0, MIN_IDX);
  const bigIdx = gi.homes.indexOf(Math.max(...gi.homes.slice(MIN_IDX + 8)));
  const second = TOP + PANEL + 56;
  const h = second + PANEL + 34;
  const before = quartersUnder("inside", 0, MIN_IDX, 100);
  const under = quartersUnder("inside", MIN_IDX, N, 100);
  const xAt = (i: number) => L + i * BW + BW / 2;
  const topBig = gi.biggest.find((b) => b.q === S.quarters[bigIdx]);
  const years = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  return (
    <div className="bpn-card">
      <div className="text-sm font-semibold text-bpn-ink">
        The decline is uneven: a few projects set each quarter, and some quarters have none
      </div>
      <div className="text-xs text-bpn-muted mb-2">
        Homes in zoning permits for projects of 10+ homes, by quarter issued, July 2016 to September 2026. Dashed line:
        MIN takes effect, July 18, 2022.
      </div>
      <div className="overflow-x-auto -mx-1 px-1">
        <svg viewBox={`0 0 ${W} ${h}`} className="w-full h-auto min-w-[560px]" role="img"
          aria-label={`Quarterly homes in zoning permits inside MIN: ${before} of ${MIN_IDX} quarters before MIN had fewer than 100 homes, against ${under} of ${N - MIN_IDX} since`}>
          <Panel k="inside" title="Inside MIN" top={TOP} under="#931010" />
          <Panel k="comparable" title="Comparable areas" top={second} under="#5c5853" />
          {years.map((y) => {
            const i = S.quarters.indexOf(`${y}Q1`);
            return [TOP + PANEL, second + PANEL].map((base) => (
              <text key={`${y}-${base}`} x={L + i * BW} y={base + 12} fontSize={9} fill="#6b665f">{y}</text>
            ));
          })}
          <text x={L + MIN_IDX * BW + 4} y={TOP - 10} fontSize={9} fill="#1a1a1a">MIN</text>
          {zeroIdx > 0 && (
            <g>
              <text x={xAt(zeroIdx) + BW / 2} y={TOP + PANEL - 22} fontSize={9} textAnchor="end" fill="#931010" fontWeight={700}>No permits</text>
              <text x={xAt(zeroIdx) + BW / 2} y={TOP + PANEL - 12} fontSize={9} textAnchor="end" fill="#931010">{quarterLabel(S.quarters[zeroIdx])}</text>
            </g>
          )}
          {topBig && (
            <g>
              <text x={xAt(bigIdx) + BW / 2} y={TOP + PANEL - (gi.homes[bigIdx] / (Math.ceil(Math.max(...gi.homes) / 500) * 500)) * PANEL - 38} fontSize={9} textAnchor="end" fill="#1a1a1a" fontWeight={700}>{topBig.address}</text>
              <text x={xAt(bigIdx) + BW / 2} y={TOP + PANEL - (gi.homes[bigIdx] / (Math.ceil(Math.max(...gi.homes) / 500) * 500)) * PANEL - 27} fontSize={9} textAnchor="end" fill="#1a1a1a">{topBig.homes} of {gi.homes[bigIdx]} homes</text>
            </g>
          )}
        </svg>
      </div>
      <div className="text-xs text-bpn-muted mt-2">
        Inside MIN, <b className="text-bpn-ink">{before} of {MIN_IDX}</b> quarters before MIN had fewer than 100 homes in
        zoning permits, against <b className="text-min-red">{under} of {N - MIN_IDX}</b> since. Comparable areas are
        census tracts outside MIN with home sale prices in the same range as the tracts inside it; the scales differ.
      </div>
    </div>
  );
};
