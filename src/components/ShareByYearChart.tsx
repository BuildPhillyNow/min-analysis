import { E } from "@/data/evidence";

/** Share of large-project zoning permits (MIN plus comparable areas) that were inside MIN, by year from July. */
export const ShareByYearChart = () => (
  <div className="bpn-card">
    <div className="text-sm font-semibold text-gray-700 mb-4">
      Share of zoning permits for projects of 10+ homes, in MIN and comparable areas, that were inside MIN
    </div>
    <div className="space-y-1.5">
      {E.zoning.yearlyShare.map((y) => (
        <div key={y.label} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-2 text-sm">
          <span className="text-bpn-muted">{y.label}</span>
          <div className="h-5 rounded-sm" style={{ width: `${y.share * 2.5}%`, background: y.underMin ? "#931010" : "#b9b1a7" }} />
          <span className={y.underMin ? "font-bold text-min-red" : "text-gray-700"}>{y.share}%</span>
        </div>
      ))}
    </div>
    <div className="text-xs text-bpn-muted mt-3">Years run July to July. Red: under MIN.</div>
  </div>
);
