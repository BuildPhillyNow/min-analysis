import { MIN_BILLS, MIN_BILLS_NOT_ENACTED, type MinBillKind } from "@/data/timeline";

/** Every enacted bill that amends § 14-533, oldest first. Map expansions in green. */

const KIND_STYLE: Record<MinBillKind, string> = {
  Created: "bg-bpn-dark text-white",
  "Map expansion": "bg-bpn-green text-white",
  "Map update": "bg-[#E4E0DB] text-bpn-ink",
  "Rule change": "bg-[#E4E0DB] text-bpn-ink",
  Exemption: "bg-[#E4E0DB] text-bpn-ink",
  Rename: "bg-[#E4E0DB] text-bpn-ink",
};

export const MinBillTimeline = () => (
  <div className="bpn-card">
    <ol className="relative border-l-2 border-bpn-border ml-2">
      {MIN_BILLS.map((b) => (
        <li key={b.file} className="ml-5 pb-5 last:pb-0">
          <span
            className={`absolute -left-[7px] mt-1.5 w-3 h-3 rounded-full ring-4 ring-white ${
              b.kind === "Map expansion" || b.kind === "Created" ? "bg-bpn-green" : "bg-[#b9b1a7]"
            }`}
          />
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-sm font-semibold text-bpn-ink">{b.passed}</span>
            <a href={b.url} className="font-mono text-xs text-bpn-green-dark underline">
              Bill {b.file}
            </a>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded ${KIND_STYLE[b.kind]}`}>{b.kind}</span>
          </div>
          <p className="text-sm text-bpn-ink mt-1">{b.summary}</p>
          <p className="text-xs text-bpn-muted mt-0.5">Sponsors: {b.sponsors}</p>
        </li>
      ))}
    </ol>
    <p className="text-xs text-bpn-muted mt-4 pt-3 border-t border-bpn-border">
      Not enacted:{" "}
      {MIN_BILLS_NOT_ENACTED.map((b) => `Bill ${b.file} (${b.sponsors}, ${b.status.toLowerCase()}). ${b.summary}`).join(" ")}{" "}
      Dates are final passage by Council. Source: Philadelphia City Council Legistar, via Civus (civus.org), checked
      Dec. 15, 2026.
    </p>
  </div>
);
