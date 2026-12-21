"use client";

import { useMemo, useState } from "react";
import mapData from "@/data/generated/min-map.json";
import { PipelineStrip, PIPE_COLORS } from "@/components/PipelineStrip";

/**
 * Map of the MIN overlay and the comparable areas, with housing projects of 10+ homes that received a zoning
 * permit since MIN took effect, each shown at its status at the end of the chosen year. Self-contained SVG; data
 * from src/data/generated/min-map.json (analysis/build_map_data.py, then map_pipeline_years.py).
 */

type Ring = number[][];
type Polygon = Ring[];
interface Project {
  address: string;
  lng: number;
  lat: number;
  units: number;
  zp: string;
  bp: string | null;
  stage: string;
  inside: boolean;
  co?: string | null;
  cmp?: boolean;
  /** Finished buildings inside MIN: "min" if the City counts its affordable homes under MIN, else "other". */
  cls?: "min" | "other";
}

const [X0, Y0, X1, Y1] = mapData.bbox;
const W = 1000;
const COS = Math.cos((((Y0 + Y1) / 2) * Math.PI) / 180);
const K = W / ((X1 - X0) * COS);
const H = Math.round((Y1 - Y0) * K);
const px = (lng: number) => (lng - X0) * COS * K;
const py = (lat: number) => (Y1 - lat) * K;

const ringPath = (ring: Ring) =>
  ring.map(([x, y], i) => `${i ? "L" : "M"}${px(x).toFixed(1)},${py(y).toFixed(1)}`).join("") + "Z";
const polyPath = (polys: Polygon[]) => polys.map((p) => p.map(ringPath).join("")).join("");
const linePath = (line: number[][]) =>
  line.map(([x, y], i) => `${i ? "L" : "M"}${px(x).toFixed(1)},${py(y).toFixed(1)}`).join("");

const YEARS = mapData.years.inside;
const CMP_YEARS = mapData.years.comparable;

type Status = "waiting" | "building" | "completed";
/** A project's status on a given day, from its permit and completion dates (not today's status). */
const statusOn = (p: Project, day: string): Status =>
  p.co && p.co < day ? "completed" : p.bp && p.bp < day ? "building" : "waiting";

const STATUS_LABEL: Record<Status, string> = {
  waiting: "Zoning permit only",
  building: "Building permit, not finished",
  completed: "Completed, a MIN project",
};
const AREA_STYLE = [
  { fill: "#931010", opacity: 0.12, stroke: "#931010" },
  { fill: "#931010", opacity: 0.12, stroke: "#931010" },
];

const radius = (units: number) => 1.6 + Math.sqrt(units) * 0.85;
const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" });

const fmt = (n: number) => n.toLocaleString("en-US");
const CLS_NOTE = "Not a MIN project: filed before MIN took effect, used the voluntary bonus, or is tax-credit housing.";

const Dot = ({ p, s, onPick }: { p: Project; s: Status; onPick: () => void }) => {
  const r = radius(p.units);
  const common = { cx: px(p.lng), cy: py(p.lat), onMouseEnter: onPick, onClick: onPick, style: { cursor: "pointer" } };
  if (s === "completed" && p.cls === "other")
    return <circle {...common} r={r + 1.5} fill={PIPE_COLORS.completed} fillOpacity={0.3} stroke={PIPE_COLORS.completed} strokeWidth={2.4} />;
  if (s === "completed")
    return <circle {...common} r={r + 1.5} fill={PIPE_COLORS.completed} stroke="#ffffff" strokeWidth={2.5} />;
  if (s === "building")
    return <circle {...common} r={r} fill="#ffffff" fillOpacity={0.6} stroke={PIPE_COLORS.building} strokeWidth={2.4} />;
  return <circle {...common} r={r} fill="#ffffff" fillOpacity={0.4} stroke="#931010" strokeWidth={1.3} strokeOpacity={0.75} />;
};

const Tile = ({ label, projects, homes, sub, green }: { label: string; projects: number; homes: number; sub: string; green?: boolean }) => (
  <div className="bg-white/70 border border-bpn-border rounded p-2.5">
    <div className="text-[11px] text-bpn-muted leading-tight min-h-[2.4em]">{label}</div>
    <div className={`font-(family-name:--font-display) text-2xl leading-tight ${green ? "text-[#00844D]" : "text-bpn-ink"}`}>
      {projects} <span className="text-xs font-semibold text-bpn-muted">{projects === 1 ? "project" : "projects"}</span>
    </div>
    <div className="text-xs font-semibold text-bpn-ink">{fmt(homes)} homes</div>
    <div className="text-[11px] text-bpn-muted leading-tight mt-0.5">{sub}</div>
  </div>
);

export const MinMap = () => {
  const [step, setStep] = useState(YEARS.length - 1);
  const [picked, setPicked] = useState<Project | null>(null);
  const y = YEARS[step];
  const c = CMP_YEARS[step];
  const end = y.end;

  const streets = useMemo(() => (mapData.streets as number[][][]).map(linePath).join(""), []);
  const comparable = useMemo(() => polyPath(mapData.comparable as Polygon[]), []);
  const stages = mapData.stages.filter((s) => s.date < end);
  const shown = (mapData.projects as Project[]).filter((p) => p.zp < end);
  const inside = shown.filter((p) => p.inside);
  const order: Status[] = ["waiting", "building", "completed"];
  const lastEnd = YEARS[YEARS.length - 1].end;
  const allInside = (mapData.projects as Project[]).filter((p) => p.inside && p.zp < lastEnd);
  const allDone = allInside.filter((p) => statusOn(p, lastEnd) === "completed").length;
  const sorted = [...inside].sort((a, b) => order.indexOf(statusOn(a, end)) - order.indexOf(statusOn(b, end)));

  return (
    <div className="bpn-card">
      <div className="text-sm font-semibold text-bpn-ink">
        Projects keep getting approved, but only {allDone} of {allInside.length} are finished
      </div>
      <div className="text-xs text-bpn-muted mb-3">
        Projects of 10+ homes with zoning approval inside MIN since it took effect. Pick a year. Circles are projects of 10+ homes, sized by homes, shown at their status at the end of that year. A
        finished building is dark green only if it is a MIN project; the other finished buildings were filed before MIN, used the
        voluntary bonus, or are tax-credit housing. Counts are all inside MIN, except where marked.
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {YEARS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setStep(i)}
            className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
              i === step ? "bg-bpn-green text-white border-bpn-green" : "bg-bpn-card text-bpn-ink border-bpn-border hover:border-bpn-green"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        <Tile label={`Newly zoned, ${y.label}`} projects={y.newZoning} homes={y.newZoningHomes}
          sub={`comparable areas: ${c.newZoning} · ${fmt(c.newZoningHomes)}`} />
        <Tile label="Newly issued a building permit" projects={y.newBuilding} homes={y.newBuildingHomes}
          sub={`comparable areas: ${c.newBuilding} · ${fmt(c.newBuildingHomes)}`} />
        <Tile label="Under construction, zoned in an earlier year" projects={y.buildingEarlier} homes={y.buildingEarlierHomes}
          sub={`comparable areas: ${c.buildingEarlier} · ${fmt(c.buildingEarlierHomes)}`} />
        <Tile label="Finished since July 2022, any project" projects={y.completed} homes={y.completedHomes} green
          sub={`${allInside.filter((p) => p.cls === "min" && statusOn(p, end) === "completed").length} are MIN projects · of ${y.total} zoned`} />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded border border-bpn-border" role="img"
        aria-label={`Map of MIN and housing projects of ten or more homes at the end of ${y.label}: ${y.completed} finished of ${y.total}, of which ${allInside.filter((p) => p.cls === "min" && statusOn(p, end) === "completed").length} are MIN projects`}>
        <rect width={W} height={H} fill="#F5F3F1" />
        <path d={comparable} fill="#3566B0" fillOpacity={0.13} stroke="none" fillRule="evenodd" />
        <path d={streets} fill="none" stroke="#E3DED8" strokeWidth={1} />
        {stages.map((s, i) => {
          const st = AREA_STYLE[i] ?? AREA_STYLE[0];
          return (
            <path key={s.id} d={polyPath(s.polygons as Polygon[])} fill={st.fill} fillOpacity={st.opacity}
              stroke={st.stroke} strokeWidth={1.2} fillRule="evenodd" />
          );
        })}
        {shown.filter((p) => p.cmp).map((p) => (
          <circle key={`${p.address}${p.zp}`} cx={px(p.lng)} cy={py(p.lat)} r={radius(p.units)} fill="#5c5853"
            fillOpacity={0.22} stroke="#5c5853" strokeOpacity={0.45} strokeWidth={0.8}
            onMouseEnter={() => setPicked(p)} onClick={() => setPicked(p)} style={{ cursor: "pointer" }} />
        ))}
        {sorted.map((p) => (
          <Dot key={`${p.address}${p.zp}`} p={p} s={statusOn(p, end)} onPick={() => setPicked(p)} />
        ))}
        {mapData.labels.map((l) => (
          <text key={l.name} x={px(l.lng)} y={py(l.lat)} textAnchor="middle" fontSize={15} fontWeight={600}
            fill="#1a1a1a" stroke="#F5F3F1" strokeWidth={3.5} paintOrder="stroke" style={{ pointerEvents: "none" }}>
            {l.name}
          </text>
        ))}
      </svg>

      <div className="mt-3 text-sm text-bpn-ink min-h-[2.5rem]">
        {picked ? (
          <span>
            <strong>{picked.address}</strong>: {picked.units} homes. Zoning permit {fmtDate(picked.zp)}
            {picked.bp ? `; building permit ${fmtDate(picked.bp)}` : "; no building permit yet"}
            {picked.co ? `; completed ${fmtDate(picked.co)}` : ""}.{" "}
            {picked.inside ? "Inside MIN." : "Comparable area outside MIN."}
            {picked.cls === "other" ? ` ${CLS_NOTE}` : ""}
            {picked.cls === "min" ? " A MIN project: the City counts its affordable homes under MIN." : ""}
          </span>
        ) : (
          <span className="text-bpn-muted">Point at or tap a circle for the project.</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-bpn-muted mt-1">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: "#fff", border: "1.5px solid #931010" }} />
          {STATUS_LABEL.waiting}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: "#fff", border: `2.5px solid ${PIPE_COLORS.building}` }} />
          {STATUS_LABEL.building}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3.5 h-3.5 rounded-full" style={{ background: PIPE_COLORS.completed }} />
          {STATUS_LABEL.completed}
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3.5 h-3.5 rounded-full" style={{ background: "rgba(0,132,77,0.3)", border: `2px solid ${PIPE_COLORS.completed}` }} />
          Completed, not a MIN project
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3.5 h-3 rounded-sm" style={{ background: "#931010", opacity: 0.3 }} />
          MIN
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3.5 h-3 rounded-sm" style={{ background: "#3566B0", opacity: 0.35 }} />
          Comparable areas (gray circles: their projects)
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-full border border-bpn-muted" />
          <span className="inline-block w-4 h-4 rounded-full border border-bpn-muted" />
          10 to 300+ homes
        </span>
      </div>

      <PipelineStrip selected={step} onSelect={setStep} />
    </div>
  );
};
