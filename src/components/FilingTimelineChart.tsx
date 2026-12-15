import T from "@/data/generated/min-filing-timeline.json";

/**
 * Zoning permits for projects of 10+ homes, by quarter issued, with the policy dates marked. Under MIN, a permit's
 * application date (its permit number) shows whether MIN's rules applied: orange bars were issued under MIN but filed
 * before July 18, 2022. Data: analysis/filing_timeline.py.
 */
const COLORS = { before: "#D8D2CA", grandfathered: "#C0841A", under: "#931010" };
const W = 640;
const L = 30;
const R = 8;
const PANEL = 112;
const TOP = 70;
const N = T.quarters.length;
const BW = (W - L - R) / N;
const START_YEAR = 2019;

/** x position of a date: quarters run along the axis, so a date sits a fraction of the way through its quarter. */
const xOf = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  const y = d.getUTCFullYear();
  const start = Date.UTC(y, 0, 1);
  const frac = (d.getTime() - start) / (365.25 * 86400000);
  return L + ((y - START_YEAR) + frac) * 4 * BW;
};

const Panel = ({ k, title, top }: { k: "inside" | "comparable"; title: string; top: number }) => {
  const g = T.groups[k];
  const tot = T.quarters.map((_, i) => g.before[i] + g.grandfathered[i] + g.under[i]);
  const max = Math.ceil(Math.max(...tot) / 5) * 5;
  const h = (n: number) => (n / max) * PANEL;
  const base = top + PANEL;
  return (
    <g>
      <text x={L} y={top - 8} fontSize={12} fontWeight={700} fill="#1a1a1a">{title}</text>
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={base - h(v)} y2={base - h(v)} stroke="#e7e2db" strokeWidth={1} />
          <text x={L - 4} y={base - h(v) + 3} fontSize={9} textAnchor="end" fill="#6b665f">{v}</text>
        </g>
      ))}
      {T.quarters.map((q, i) => {
        let y = base;
        return (
          <g key={q}>
            {(["before", "grandfathered", "under"] as const).map((s) => {
              const n = g[s][i];
              if (!n) return null;
              y -= h(n);
              return <rect key={s} x={L + i * BW + 1.5} y={y} width={BW - 3} height={h(n)} fill={COLORS[s]} />;
            })}
          </g>
        );
      })}
      <line x1={L} x2={W - R} y1={base} y2={base} stroke="#8d877f" strokeWidth={1} />
    </g>
  );
};

export const FilingTimelineChart = () => {
  const gi = T.groups.inside;
  const gc = T.groups.comparable;
  const h = TOP + PANEL * 2 + 70;
  const second = TOP + PANEL + 44;
  return (
    <div className="bpn-card">
      <div className="text-sm font-semibold text-bpn-ink">
        Projects with zoning permits issued under MIN whose applications were filed before July 18, 2022
      </div>
      <div className="text-xs text-bpn-muted mb-2">
        Projects of 10+ homes zoned each quarter, 2019 to 2026, by whether MIN&rsquo;s rules covered them. Orange: the
        permit was issued under MIN, but the application was filed before it took effect.
      </div>
      <div className="overflow-x-auto -mx-1 px-1">
      <svg viewBox={`0 0 ${W} ${h}`} className="w-full h-auto min-w-[560px]" role="img"
        aria-label={`Quarterly zoning permits for projects of 10 or more homes, ${gi.grandfatheredTotal} of ${gi.totalPost} inside MIN since July 2022 were filed before MIN took effect`}>
        <Panel k="inside" title="Inside MIN" top={TOP} />
        <Panel k="comparable" title="Comparable areas" top={second} />
        {T.policy.map((p, i) => {
          const x = xOf(p.date);
          const labelY = 12 + i * 14;
          return (
            <g key={p.date}>
              <line x1={x} x2={x} y1={labelY + 4} y2={second + PANEL} stroke="#1a1a1a" strokeWidth={1.2} strokeDasharray="4 3" />
              <text x={x + (i === 0 ? -4 : 4)} y={labelY} fontSize={9.5} fontWeight={700} fill="#1a1a1a"
                textAnchor={i === 0 ? "end" : "start"}>
                {i === 0 ? "Dec. 31, 2021: last day for the full abatement" : i === 1 ? "July 18, 2022: MIN takes effect" : "Apr. 25, 2023: 54th to 63rd St corridor added"}
              </text>
            </g>
          );
        })}
        {[2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => (
          <text key={y} x={L + (y - START_YEAR) * 4 * BW + 2 * BW} y={second + PANEL + 14} fontSize={10} textAnchor="middle" fill="#4b4741">{y}</text>
        ))}
      </svg>
      </div>
      <div className="sm:hidden text-[11px] text-bpn-muted">Swipe the chart sideways to see all years.</div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-bpn-muted mt-1">
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3" style={{ background: COLORS.before }} />Issued before MIN</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3" style={{ background: COLORS.grandfathered }} />Issued under MIN, filed before it</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3" style={{ background: COLORS.under }} />Filed under MIN</span>
      </div>
      <p className="text-xs text-bpn-muted mt-3">
        Inside MIN, <b>{gi.grandfatheredTotal} of {gi.totalPost} projects</b> ({gi.grandfatheredHomes.toLocaleString()} of{" "}
        {gi.totalPostHomes.toLocaleString()} homes) zoned since July 2022 were filed before it; in the comparable areas,{" "}
        <b>{gc.grandfatheredTotal} of {gc.totalPost}</b>. Two inside-MIN permits issued in late 2025 (430 W Berks St, 3935
        Ogden St) carry 2022 application numbers. The filing date comes from the permit number, which the City assigns
        at application; numbers just either side of July 18, 2022 cannot be placed exactly. Counts are to November 2026.
      </p>
    </div>
  );
};
