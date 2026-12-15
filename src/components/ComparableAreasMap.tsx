import C from "@/data/generated/min-comparable.json";
import mapData from "@/data/generated/min-map.json";

/**
 * Citywide map of the comparable areas (census tracts outside MIN priced like MIN's, analysis/comparable_areas.py)
 * and MIN itself. Static SVG, no tiles.
 */
type Ring = number[][];
const polys = (C.geometry.type === "Polygon" ? [C.geometry.coordinates] : C.geometry.coordinates) as Ring[][];
const cityPolys = (C.city.type === "Polygon" ? [C.city.coordinates] : C.city.coordinates) as Ring[][];
const all = cityPolys.flat(2);
const X0 = Math.min(...all.map((p) => p[0])), X1 = Math.max(...all.map((p) => p[0]));
const Y0 = Math.min(...all.map((p) => p[1])), Y1 = Math.max(...all.map((p) => p[1]));
const COS = Math.cos((((Y0 + Y1) / 2) * Math.PI) / 180);
const W = 600;
const K = W / ((X1 - X0) * COS);
const H = Math.round((Y1 - Y0) * K);
const ring = (r: Ring) => r.map(([x, y], i) => `${i ? "L" : "M"}${((x - X0) * COS * K).toFixed(1)},${((Y1 - y) * K).toFixed(1)}`).join("") + "Z";
const path = (ps: Ring[][]) => ps.map((p) => p.map(ring).join("")).join("");

export const ComparableAreasMap = () => (
  <div className="bpn-card my-4 max-w-xl">
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
      aria-label={`Map of Philadelphia showing the ${C.tracts} comparable census tracts and the MIN overlay`}>
      <path d={path(cityPolys)} fill="#F5F3F1" stroke="#9a948c" strokeWidth={1} />
      <path d={path(polys)} fill="#3566B0" fillOpacity={0.35} stroke="#3566B0" strokeWidth={0.6} fillRule="evenodd" />
      {mapData.stages.map((s) => (
        <path key={s.id} d={path(s.polygons as Ring[][])} fill="#931010" fillOpacity={0.55} stroke="#931010" strokeWidth={0.8} fillRule="evenodd" />
      ))}
    </svg>
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-bpn-muted mt-2">
      <span className="flex items-center gap-1"><span className="inline-block w-3.5 h-3 rounded-sm" style={{ background: "#3566B0", opacity: 0.6 }} />Comparable areas ({C.tracts} census tracts)</span>
      <span className="flex items-center gap-1"><span className="inline-block w-3.5 h-3 rounded-sm" style={{ background: "#931010", opacity: 0.7 }} />MIN</span>
      <span>Blank: priced above or below MIN&rsquo;s range, or no sales data</span>
    </div>
  </div>
);
