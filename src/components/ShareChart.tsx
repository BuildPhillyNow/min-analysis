/**
 * Year-by-year share chart: one bar per year, with the years under MIN in red.
 * Plain HTML/CSS so it prints and needs no chart library.
 */

interface Year {
  label: string;
  share: number | null;
  underMin: boolean;
}

interface ShareChartProps {
  title: string;
  years: Year[];
  /** top of the vertical scale, in percent */
  max?: number;
  note?: string;
}

export const ShareChart = ({ title, years, max = 40, note }: ShareChartProps) => (
  <div className="bg-white rounded-xl p-5 shadow-sm">
    <div className="text-sm font-semibold text-gray-700 mb-4">{title}</div>
    <div className="flex items-end gap-1 md:gap-2 h-44 border-b border-gray-300">
      {years.map((y) => (
        <div key={y.label} className="flex-1 flex flex-col items-center justify-end h-full">
          <span className={`text-[11px] font-semibold mb-1 ${y.underMin ? "text-min-red" : "text-gray-500"}`}>
            {y.share === null ? "" : `${y.share}%`}
          </span>
          <div
            className="w-full rounded-t"
            style={{
              height: `${Math.min(((y.share ?? 0) / max) * 100, 100)}%`,
              background: y.underMin ? "#c0392b" : "#94a3b8",
            }}
          />
        </div>
      ))}
    </div>
    <div className="flex gap-1 md:gap-2 mt-1">
      {years.map((y) => (
        <div key={y.label} className="flex-1 text-center text-[9px] md:text-[10px] text-gray-400 leading-tight">
          {y.label}
        </div>
      ))}
    </div>
    <div className="flex items-center gap-4 text-[11px] text-gray-500 mt-3">
      <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ background: "#94a3b8" }} /> Before MIN</span>
      <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ background: "#c0392b" }} /> Under MIN</span>
      {note && <span className="text-gray-400">{note}</span>}
    </div>
  </div>
);
