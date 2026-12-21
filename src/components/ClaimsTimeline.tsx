import { MIN_BILLS } from "@/data/timeline";
import { RECORD_EVENTS, type RecordCard, type RecordSide } from "@/data/recordTimeline";

/** One dated list: bills that changed MIN, what Gauthier's office said, and what the record showed. */

interface Row {
  iso: string;
  label: string;
  bills: typeof MIN_BILLS;
  cards: RecordCard[];
}

const toIso = (passed: string) => {
  const d = new Date(passed.replace(/\./g, ""));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const buildRows = (): Row[] => {
  const rows: Row[] = RECORD_EVENTS.map((e) => ({ iso: e.iso, label: e.label, bills: [], cards: e.cards }));
  for (const b of MIN_BILLS) {
    rows.push({ iso: toIso(b.passed), label: b.passed, bills: [b], cards: [] });
  }
  return rows.sort((a, b) => a.iso.localeCompare(b.iso));
};

const SIDE_LABEL: Record<RecordSide, string> = { office: "Council office said", record: "The record showed" };
const SIDE_STYLE: Record<RecordSide, string> = {
  office: "border-l-[#9a5b13]",
  record: "border-l-bpn-green",
};
const SIDE_TAG: Record<RecordSide, string> = { office: "text-[#9a5b13]", record: "text-bpn-green-dark" };

const Card = ({ card }: { card: RecordCard }) => (
  <div className={`bg-white border border-bpn-border border-l-4 ${SIDE_STYLE[card.side]} rounded px-4 py-3`}>
    <p className={`text-[11px] font-bold uppercase tracking-[0.12em] mb-1 ${SIDE_TAG[card.side]}`}>{SIDE_LABEL[card.side]}</p>
    <p className="text-[15px] text-bpn-ink">{card.text}</p>
    <p className="text-xs text-bpn-muted mt-1.5">
      {card.sources.map((s, i) => (
        <span key={s.url}>
          {i > 0 && " · "}
          <a href={s.url} className="underline text-bpn-green-dark">
            {s.label}
          </a>
        </span>
      ))}
    </p>
  </div>
);

const BillCard = ({ bill }: { bill: Row["bills"][number] }) => (
  <div className="bg-white border border-bpn-border border-l-4 border-l-[#b9b1a7] rounded px-4 py-3">
    <p className="text-[11px] font-bold uppercase tracking-[0.12em] mb-1 text-bpn-muted">Council passed · {bill.kind}</p>
    <p className="text-[15px] text-bpn-ink">{bill.summary}</p>
    <p className="text-xs text-bpn-muted mt-1.5">
      <a href={bill.url} className="underline text-bpn-green-dark">
        Bill {bill.file}
      </a>{" "}
      · Sponsors: {bill.sponsors}
    </p>
  </div>
);

export const ClaimsTimeline = () => {
  const rows = buildRows();
  return (
    <ol className="max-w-3xl space-y-6">
      {rows.map((r) => (
        <li key={`${r.iso}-${r.label}`} className="grid md:grid-cols-[110px_1fr] gap-x-5 gap-y-2">
          <p className="text-sm font-semibold text-bpn-ink md:text-right md:pt-3">{r.label}</p>
          <div className="space-y-2">
            {r.cards.map((c, i) => (
              <Card key={i} card={c} />
            ))}
            {r.bills.map((b) => (
              <BillCard key={b.file} bill={b} />
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
};
