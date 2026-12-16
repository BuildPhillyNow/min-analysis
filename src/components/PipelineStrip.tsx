import mapData from "@/data/generated/min-map.json";

/**
 * Year-by-year pipeline under the MIN map, for projects of 10+ homes zoned since July 18, 2022: projects and homes
 * newly zoned each year inside MIN (and, from the sm breakpoint, in the comparable areas), and the homes at each
 * year's end that are waiting, building or completed. Data: analysis/map_pipeline_years.py.
 */
export const PIPE_COLORS = { waiting: "#D8D2CA", building: "#C0841A", completed: "#00844D" };
type Year = (typeof mapData.years.inside)[number];

export const fmt = (n: number) => n.toLocaleString("en-US");
const ph = (p: number, h: number) => `${p} · ${fmt(h)}`;

const Bar = ({ y, max, outline }: { y: Year; max: number; outline?: boolean }) => (
  <div
    className="flex h-4 gap-[2px]"
    style={{ width: `${(y.totalHomes / max) * 100}%`, outline: outline ? "1.5px solid #1a1a1a" : undefined, outlineOffset: 2 }}
  >
    {([["waiting", y.waitingHomes], ["building", y.buildingHomes], ["completed", y.completedHomes]] as const).map(([k, v]) =>
      v ? <div key={k} style={{ flex: v, background: PIPE_COLORS[k] }} /> : null,
    )}
  </div>
);

export const PipelineStrip = ({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) => {
  const ins = mapData.years.inside;
  const cmp = mapData.years.comparable;
  const max = Math.max(...ins.map((y) => y.totalHomes));
  const last = ins[ins.length - 1];
  const lastC = cmp[cmp.length - 1];
  const pct = (a: number, b: number) => Math.round((a / b) * 100);
  return (
    <div className="mt-5 border-t border-bpn-border pt-4">
      <div className="text-sm font-semibold text-bpn-ink">Every year at once</div>
      <div className="text-xs text-bpn-muted mb-3">
        Projects · homes newly zoned each year; bar: homes zoned since July 2022 inside MIN, by where they stood at the
        year&rsquo;s end. Projects of 10+ homes.
      </div>
      <div className="grid grid-cols-[62px_64px_minmax(0,1fr)] sm:grid-cols-[92px_84px_84px_minmax(0,1fr)] gap-x-3 gap-y-2 items-center text-xs">
        <span className="text-[11px] text-bpn-muted leading-tight">Year, July to July</span>
        <span className="text-[11px] text-bpn-muted leading-tight">Newly zoned, MIN</span>
        <span className="hidden sm:block text-[11px] text-bpn-muted leading-tight">Comparable areas</span>
        <span className="text-[11px] text-bpn-muted leading-tight">Homes at year&rsquo;s end</span>
        {ins.map((y, i) => (
          <button key={y.label} type="button" onClick={() => onSelect(i)} className="contents text-left" aria-label={`Show ${y.label}`}>
            <span className={i === selected ? "font-bold text-bpn-ink" : "text-bpn-ink"}>{y.label}</span>
            <span className="text-min-red whitespace-nowrap"><b className="text-sm">{y.newZoning}</b> · {fmt(y.newZoningHomes)}</span>
            <span className="hidden sm:block text-bpn-muted whitespace-nowrap">{ph(cmp[i].newZoning, cmp[i].newZoningHomes)}</span>
            <Bar y={y} max={max} outline={i === selected} />
          </button>
        ))}
      </div>
      <p className="text-xs text-bpn-muted mt-3">
        <span className="sm:hidden">
          Comparable areas, newly zoned (projects): {cmp.slice(0, -1).map((y) => y.newZoning).join(" → ")}.{" "}
        </span>
        Both groups are slow to finish: {pct(last.completedHomes, last.totalHomes)}% of the homes with zoning approval inside MIN since
        July 2022 are complete, and {pct(lastC.completedHomes, lastC.totalHomes)}% in the comparable areas. The
        difference is how many start: projects newly zoned fell from {ins[0].newZoning} a year to{" "}
        {ins[ins.length - 2].newZoning} inside MIN, and from {cmp[0].newZoning} to {cmp[cmp.length - 2].newZoning} in the
        comparable areas.
      </p>
    </div>
  );
};
