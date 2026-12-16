import { TOC_STATIONS, TOC_GATE } from "@/data/toc-gate";

const fmt = (n: number) => n.toLocaleString("en-US");
const share = (s: { allowed: number; behind: number }) => Math.round((s.behind / s.allowed) * 100);

/** Share of homes allowed near each station that are inside MIN. */
export const TocGateChart = () => {
  const rows = [...TOC_STATIONS].sort((a, b) => share(b) - share(a));
  return (
    <div className="bpn-card">
      <p className="font-(family-name:--font-display) text-lg leading-snug text-bpn-ink">
        Share of homes allowed near each station that are inside MIN
      </p>
      <p className="text-[13px] text-bpn-muted mt-1 mb-4">
        Underused lots within a quarter mile of the station.
      </p>
      <div className="divide-y divide-bpn-border/70 border-y border-bpn-border/70">
        {rows.map((s) => (
          <div key={s.name} className="grid grid-cols-[9rem_1fr_2.75rem] sm:grid-cols-[14rem_1fr_3.5rem] items-center gap-3 h-10">
            <span className="text-[13px] text-bpn-ink leading-[1.15]">{s.name}</span>
            <div className="relative h-5 bg-[#E4E0DB]">
              <div className="absolute inset-y-0 left-0 bg-min-red" style={{ width: `${share(s)}%` }} />
            </div>
            <span className="text-[13px] font-bold text-bpn-ink text-right tabular-nums">{share(s)}%</span>
          </div>
        ))}
      </div>
      <p className="text-[12px] text-bpn-muted mt-4">
        Across the 13 stations, {fmt(TOC_GATE.behind)} of {fmt(TOC_GATE.allowed)} homes (
        {Math.round((TOC_GATE.behind / TOC_GATE.allowed) * 100)}%). Neighboring stations overlap, so the rows do not sum
        to that total. Source: Build Philly Now&rsquo;s /TOC analysis.
      </p>
    </div>
  );
};
