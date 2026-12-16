import type { ReactNode } from "react";
import { sg } from "@/data/evidence";

export type Stat = { insideChg: number; controlChg: number; gap: number; gapLow: number; gapHigh: number };
export type Line = { label: string; r: Stat };

type Verdict = "clear" | "chance" | "same";
const verdictOf = (r: { gap: number; gapLow: number; gapHigh: number }): Verdict =>
  Math.abs(r.gap) <= 3 ? "same" : r.gapLow > 0 ? "clear" : "chance";

const VERDICT = {
  clear: { text: "Clear gap", bg: "#F6EBEA", fg: "#6E0C0C", color: "#931010" },
  chance: { text: "Could be chance", bg: "#F3E8CF", fg: "#6B4A0E", color: "#C0841A" },
  same: { text: "About the same", bg: "#E4E0DB", fg: "#4a4640", color: "#8d877f" },
} as const;

export const Chip = ({ v }: { v: Verdict }) => (
  <span className="inline-block whitespace-nowrap px-2 py-0.5 text-[11px] font-bold" style={{ background: VERDICT[v].bg, color: VERDICT[v].fg }}>
    {VERDICT[v].text}
  </span>
);

const LO = -60;
const HI = 100;
const pct = (v: number) => `${((Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO)) * 100}%`;

/** The gap as a dot, with its 95% range as a line. The dashed vertical line is zero: a range that crosses it could be chance. */
const GapChart = ({ r }: { r: Stat }) => {
  const c = VERDICT[verdictOf(r)].color;
  return (
    <div className="relative h-[26px] w-full" role="img" aria-label={`Gap ${r.gap} points, range ${r.gapLow} to ${r.gapHigh}`}>
      <div className="absolute inset-x-0 top-[12px] h-px bg-bpn-border" />
      <div className="absolute top-[2px] bottom-[2px] border-l border-dashed border-bpn-ink" style={{ left: pct(0) }} />
      <div className="absolute top-[11px] h-[3px] rounded-full" style={{ left: pct(r.gapLow), width: `calc(${pct(r.gapHigh)} - ${pct(r.gapLow)})`, background: c }} />
      <div className="absolute top-[7px] w-[11px] h-[11px] -ml-[5px] rounded-full border-[1.5px] border-bpn-card" style={{ left: pct(r.gap), background: c }} />
    </div>
  );
};

const ROW = "grid grid-cols-[1fr_auto_auto] md:grid-cols-[78px_84px_92px_minmax(0,1fr)] gap-x-3 gap-y-1.5 items-center";
const CELL = "flex items-center gap-3";

const Ticks = () => (
  <div className="relative flex-1 h-4 text-[10px] text-bpn-muted" aria-hidden>
    {[-50, 0, 50, 100].map((t) => (
      <span key={t} className="absolute -translate-x-1/2" style={{ left: pct(t) }}>
        {t === 0 ? "0" : `${t > 0 ? "+" : "−"}${Math.abs(t)}`}
      </span>
    ))}
  </div>
);

/** Column heads for a group of result cards. */
export const ResultHeads = ({ vs }: { vs: string }) => (
  <div className="hidden md:grid grid-cols-[78px_84px_92px_minmax(0,1fr)] gap-x-3 px-4 pb-1.5 text-[11px] font-bold text-bpn-muted items-end">
    <span />
    <span>Inside MIN</span>
    <span>{vs}</span>
    <div className="flex items-end gap-3">
      <span className="w-[112px] shrink-0 leading-tight">Gap between them, in points</span>
      <Ticks />
      <span className="w-[108px] shrink-0" />
    </div>
  </div>
);

const Num = ({ v, cap }: { v: number; cap: string }) => (
  <span className="tabular-nums">
    <span className="md:hidden block text-[10px] text-bpn-muted leading-none mb-0.5">{cap}</span>
    <span className="text-[15px] font-semibold text-bpn-ink">{`${sg(v)}%`}</span>
  </span>
);

const ResultLine = ({ line, vs }: { line: Line; vs: string }) => {
  const r = line.r;
  return (
    <div className={ROW}>
      <span className="text-[13px] font-bold text-bpn-ink">{line.label}</span>
      <Num v={r.insideChg} cap="Inside MIN" />
      <Num v={r.controlChg} cap={vs} />
      <div className={`${CELL} flex-wrap md:flex-nowrap col-span-3 md:col-span-1`}>
        <div className="w-[112px] shrink-0 leading-tight tabular-nums">
          <span className="text-[17px] font-bold text-bpn-ink">{r.gap}</span>
          <span className="text-[11px] text-bpn-muted"> points</span>
          <div className="text-[11px] text-bpn-muted">range {sg(r.gapLow)} to {sg(r.gapHigh)}</div>
        </div>
        <div className="order-3 basis-full md:order-none md:basis-auto md:flex-1 min-w-0"><GapChart r={r} /></div>
        <div className="ml-auto md:ml-0 md:w-[108px] shrink-0 text-right"><Chip v={verdictOf(r)} /></div>
      </div>
    </div>
  );
};

/** One test: a plain question, a note on what it does, and the result for each measure. */
export const ResultCard = ({ q, note, vs = "Comparable areas", lines }: { q: string; note?: ReactNode; vs?: string; lines: Line[] }) => (
  <div className="bg-bpn-card border border-bpn-border px-4 py-3.5 mb-2.5">
    <div className="font-(family-name:--font-display) text-[16px] leading-snug text-bpn-ink">{q}</div>
    {note && <div className="text-[12.5px] leading-snug text-bpn-muted mt-0.5 mb-2.5 max-w-[78ch]">{note}</div>}
    <div className={`space-y-2.5 ${note ? "" : "mt-2.5"}`}>
      {lines.map((l) => <ResultLine key={l.label} line={l} vs={vs} />)}
    </div>
  </div>
);

/** A result that is not a before-and-after change: odds, shares, or a plain statement. */
export const TextCard = ({ q, children, chip }: { q: string; children: ReactNode; chip?: Verdict }) => (
  <div className="bg-bpn-card border border-bpn-border px-4 py-3.5 mb-2.5">
    <div className="flex items-start justify-between gap-3">
      <div className="font-(family-name:--font-display) text-[16px] leading-snug text-bpn-ink">{q}</div>
      {chip && <Chip v={chip} />}
    </div>
    <div className="text-[13.5px] leading-snug text-bpn-ink mt-1.5 max-w-[78ch]">{children}</div>
  </div>
);

export { verdictOf };
