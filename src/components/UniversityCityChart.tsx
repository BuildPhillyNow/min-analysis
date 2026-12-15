import { E } from "@/data/evidence";

/**
 * Paired bars: for each area, projects of 10+ homes started in the four years
 * before MIN (July 2016 to July 2020) and in the four years since (July 2022 to
 * July 2026). Each area's "before" bar is full width, so areas of different size
 * read on one scale. Center City has no MIN; it is the comparison.
 */

const areas = [
  { label: "University City", sub: "inside MIN", x: E.ucSize.uc, color: "#c0392b" },
  { label: "Center City core", sub: "no MIN", x: E.ucSize.core, color: "#64748b" },
  { label: "Greater Center City", sub: "no MIN", x: E.ucSize.greater, color: "#64748b" },
] as const;

export const UniversityCityChart = () => (
  <div className="bg-white rounded-xl p-5 shadow-sm">
    <div className="text-sm font-semibold text-gray-700 mb-5">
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
              <span className="text-sm font-medium text-gray-800">
                {label} <span className="text-xs font-normal text-gray-400">({sub})</span>
              </span>
              <span className="text-sm font-bold" style={{ color }}>
                {change}%
              </span>
            </div>
            <div className="space-y-1">
              <div className="relative h-7 rounded bg-gray-100">
                <div className="h-full rounded bg-gray-300 flex items-center justify-end pr-2" style={{ width: "100%" }}>
                  <span className="text-gray-700 text-xs font-bold">{before} projects</span>
                </div>
              </div>
              <div className="relative h-7 rounded bg-gray-100">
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

    <div className="flex gap-5 text-[11px] text-gray-500 mt-4">
      <span>
        <span className="inline-block w-3 h-3 rounded-sm bg-gray-300 align-middle mr-1" />
        July 2016&ndash;July 2020
      </span>
      <span>
        <span className="inline-block w-3 h-3 rounded-sm bg-gray-500 align-middle mr-1" />
        July 2022&ndash;July 2026
      </span>
    </div>
  </div>
);
