import { E } from "@/data/evidence";

/**
 * Paired bars: for each area, projects of 10+ homes started in the four years
 * before MIN (July 2016 to July 2020) and in the four years since (July 2022 to
 * July 2026). Each area's "before" bar is full width, so areas of different size
 * read on one scale. Center City has no MIN; it is the comparison.
 */

const areas = [
  { label: "University City", sub: "inside MIN", x: E.ucSize.uc, color: "#931010" },
  { label: "Center City core", sub: "no MIN", x: E.ucSize.core, color: "#5c5853" },
  { label: "Greater Center City", sub: "no MIN", x: E.ucSize.greater, color: "#5c5853" },
] as const;

export const UniversityCityChart = () => (
  <div className="bpn-card">
    <div className="text-sm font-semibold text-bpn-ink mb-5">
      Housing projects of 10+ homes started in four years, before and since MIN took effect
    </div>

    <div className="space-y-6">
      {areas.map(({ label, sub, x, color }) => {
        const before = x.before.projects;
        const after = x.underMin.projects;
        const change = Math.round((after / before - 1) * 100);
        return (
          <div key={label}>
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-sm font-medium text-bpn-ink">
                {label} <span className="text-xs font-normal text-bpn-muted">({sub})</span>
              </span>
              <span className="text-sm font-bold" style={{ color }}>
                {change < 0 ? `−${Math.abs(change)}` : change}%
              </span>
            </div>
            <div className="space-y-1">
              <div className="relative h-7 rounded bg-bpn-border/60">
                <div className="h-full rounded bg-[#d8d4cf] flex items-center justify-end pr-2" style={{ width: "100%" }}>
                  <span className="text-bpn-ink text-xs font-bold">{before} projects</span>
                </div>
              </div>
              <div className="relative h-7 rounded bg-bpn-border/60">
                <div
                  className="h-full rounded flex items-center justify-end pr-2 min-w-[5.5rem]"
                  style={{ width: `${(after / before) * 100}%`, background: color }}
                >
                  <span className="text-white text-xs font-bold">{after} projects</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>

    <div className="flex gap-5 text-[11px] text-bpn-muted mt-4">
      <span>
        <span className="inline-block w-3 h-3 rounded-sm bg-[#d8d4cf] align-middle mr-1" />
        July 2016&ndash;July 2020
      </span>
      <span>
        <span className="inline-block w-3 h-3 rounded-sm bg-bpn-cream0 align-middle mr-1" />
        July 2022&ndash;July 2026
      </span>
    </div>
  </div>
);
