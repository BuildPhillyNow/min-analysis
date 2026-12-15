import { E } from "@/data/evidence";

/**
 * Indexed decline chart. Each bar is the homes in zoning permits for 10+ home projects
 * each year under MIN, as a share of the same area's own 2016-2020 rate (=100%).
 * Indexing lets areas of very different size be read on one scale. Plain HTML/CSS.
 */

const Z = E.zoning;
const fmt = (n: number) => Math.round(n).toLocaleString();
const homes = (x: { insideBase: number; insidePost: number }) => `${fmt(x.insideBase)} → ${fmt(x.insidePost)} homes a year`;
const ctlHomes = (x: { controlBase: number; controlPost: number }) => `${fmt(x.controlBase)} → ${fmt(x.controlPost)} homes a year`;

const rows = [
  { label: "Inside MIN", pct: 100 + Z.main.units.insideChg, sub: homes(Z.main.units), color: "#931010" },
  { label: "MIN in District 3 (West Philadelphia)", pct: 100 + Z.district3.units.insideChg, sub: homes(Z.district3.units), color: "#6E0C0C" },
  { label: "MIN in University City", pct: 100 + Z.ucVsCore.units.insideChg, sub: homes(Z.ucVsCore.units), color: "#6E0C0C" },
  { label: "MIN in District 7 (Kensington to Frankford)", pct: 100 + Z.district7.units.insideChg, sub: homes(Z.district7.units), color: "#B85450" },
  { label: "Comparable areas outside MIN", pct: 100 + Z.main.units.controlChg, sub: ctlHomes(Z.main.units), color: "#5c5853" },
  { label: "Center City core (no MIN)", pct: 100 + Z.ucVsCore.units.controlChg, sub: ctlHomes(Z.ucVsCore.units), color: "#5c5853" },
];

export const ProductionDeclineChart = () => (
  <div className="bpn-card">
    <div className="text-sm font-semibold text-gray-700 mb-5">
      Homes in zoning permits for projects of 10+ homes, each year under MIN, as a share of the same area&rsquo;s
      2016&ndash;2020 rate
    </div>

    <div className="space-y-5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between gap-3 mb-1.5">
            <span className="text-sm font-medium text-gray-800">{r.label}</span>
            <span className="text-xs text-bpn-muted text-right">{r.sub}</span>
          </div>
          <div className="relative h-9 rounded bg-bpn-border/60">
            <div className="absolute inset-y-0 right-0 border-r-2 border-dashed border-gray-400" />
            <div className="h-full rounded flex items-center justify-end pr-2 min-w-[2.5rem]"
              style={{ width: `${r.pct}%`, background: r.color }}>
              <span className="text-white text-sm font-bold">{r.pct}%</span>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="flex justify-between text-[11px] text-bpn-muted mt-2">
      <span>0</span>
      <span>100% = each area&rsquo;s 2016&ndash;2020 yearly rate</span>
    </div>
  </div>
);
