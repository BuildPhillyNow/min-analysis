import { UNIT_PRODUCTION } from "@/data/min-stats";

/**
 * Indexed decline chart. Each bar is annual production AFTER MIN as a share of
 * that area's OWN pre-MIN rate (=100%). Indexing solves the ~7:1 scale gap
 * between inside (2,133/yr) and the comparison (289/yr) so both declines are
 * readable; the gap between the bars is the difference-in-differences — the
 * within-district gap (an upper bound on MIN's effect; see METHODOLOGY §2). Built in plain HTML/CSS (a cumulative line, or a
 * raw grouped bar, can't show a rate decline legibly).
 */

const fmt = (n: number) => n.toLocaleString();

const rows = [
  {
    label: "Inside MIN",
    pct: Math.round(100 - UNIT_PRODUCTION.inside.declinePct),
    sub: `${fmt(UNIT_PRODUCTION.inside.preRate)} → ${fmt(UNIT_PRODUCTION.inside.postRate)} units/yr`,
    color: "#c0392b",
  },
  {
    label: "Rest of Districts 3 and 7",
    pct: Math.round(100 - UNIT_PRODUCTION.outside.declinePct),
    sub: `${fmt(UNIT_PRODUCTION.outside.preRate)} → ${fmt(UNIT_PRODUCTION.outside.postRate)} units/yr`,
    color: "#94a3b8",
  },
];

export const ProductionDeclineChart = () => (
  <div className="bg-white rounded-xl p-5 shadow-sm">
    <div className="text-sm font-semibold text-gray-700 mb-5">
      Annual housing production after MIN, vs. each area&rsquo;s own pre-MIN rate
    </div>

    <div className="space-y-5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-800">{r.label}</span>
            <span className="text-xs text-gray-400">{r.sub}</span>
          </div>
          <div className="relative h-9 rounded bg-gray-100">
            {/* full width = the area's own pre-MIN rate (100%) */}
            <div className="absolute inset-y-0 right-0 border-r-2 border-dashed border-gray-400" />
            <div className="h-full rounded flex items-center justify-end pr-2 min-w-[2.5rem]"
              style={{ width: `${r.pct}%`, background: r.color }}>
              <span className="text-white text-sm font-bold">{r.pct}%</span>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="flex justify-between text-[11px] text-gray-400 mt-2">
      <span>0</span>
      <span>100% = each area&rsquo;s pre-MIN annual rate</span>
    </div>
  </div>
);
