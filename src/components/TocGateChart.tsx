import { TOC_STATIONS, TOC_GATE } from "@/data/toc-gate";

const fmt = (n: number) => n.toLocaleString("en-US");
const share = (s: { allowed: number; behind: number }) => Math.round((s.behind / s.allowed) * 100);

/** Share of the homes zoning allows near each designated station that sit inside MIN. */
export const TocGateChart = () => {
  const rows = [...TOC_STATIONS].sort((a, b) => share(b) - share(a));
  return (
    <div className="bpn-card">
      <p className="font-(family-name:--font-display) text-lg leading-snug text-bpn-ink">
        Share of the homes zoning allows near each designated station that sit inside MIN
      </p>
      <p className="text-[13px] text-bpn-muted mt-1 mb-4">
        Underused lots within a quarter mile of the station. Homes allowed today, not a forecast.
      </p>
      <div className="space-y-2">
        {rows.map((s) => (
          <div key={s.name} className="grid grid-cols-[8.5rem_1fr_3rem] sm:grid-cols-[13rem_1fr_3.5rem] items-center gap-3">
            <span className="text-[13px] text-bpn-ink leading-tight">{s.name}</span>
            <div className="relative h-4 bg-[#E4E0DB]">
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
