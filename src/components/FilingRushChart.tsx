import { E } from "@/data/evidence";

/** Projects with zoning permits issued under MIN that were filed before it took effect, inside MIN and outside. */
const Z = E.zoning;
const rows = [
  { label: "Inside MIN", n: Z.filedBefore.inside, of: Z.filedBefore.insidePost, color: "#931010" },
  { label: "Comparable areas", n: Z.filedBefore.control, of: Z.filedBefore.controlPost, color: "#5c5853" },
];

export const FilingRushChart = () => (
  <div className="bpn-card">
    <div className="text-sm font-semibold text-gray-700 mb-4">
      Projects with zoning permits issued under MIN whose applications were filed before July 18, 2022
    </div>
    <div className="space-y-3">
      {rows.map((r) => {
        const pct = Math.round((r.n / r.of) * 100);
        return (
          <div key={r.label}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-800">{r.label}</span>
              <span className="text-bpn-muted">{r.n} of {r.of} projects</span>
            </div>
            <div className="h-7 rounded bg-bpn-border/60">
              <div className="h-full rounded flex items-center justify-end pr-2" style={{ width: `${pct}%`, background: r.color }}>
                <span className="text-white text-sm font-bold">{pct}%</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
