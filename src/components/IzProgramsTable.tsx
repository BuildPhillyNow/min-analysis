import { IZ_PROGRAMS, IZ_PROGRAMS_NOTE, IZ_PROGRAMS_SOURCE } from "@/data/iz-programs";

/** Four-city comparison of mandatory inclusionary programs, MIN highlighted. */
export const IzProgramsTable = () => (
  <div className="bpn-card overflow-x-auto my-6">
    <div className="text-[14.5px] font-bold text-bpn-ink mb-1">
      Portland, Baltimore and Minneapolis offset the cost of their mandates. MIN does not.
    </div>
    <p className="text-[12.5px] text-bpn-muted mb-3">
      Mandatory inclusionary programs in seven big cities: who must build affordable homes, how many, at what income
      limit, and who pays the difference.
    </p>
    <table className="w-full text-[13.5px] border-collapse min-w-[720px]">
      <thead>
        <tr className="border-b-2 border-bpn-ink">
          {["Program", "Type", "Applies to", "Affordable homes required", "Public offset for the cost"].map((h) => (
            <th key={h} className="px-2 py-1.5 text-left text-[11px] font-bold text-bpn-muted align-bottom">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {IZ_PROGRAMS.map((r) => (
          <tr key={r.program} className={`border-b border-bpn-border ${r.isMin ? "bg-bpn-green/10 font-bold" : ""}`}>
            <td className="px-2 py-2 align-top">
              {r.program}
              <div className="text-[12px] font-normal text-bpn-muted">{r.since}</div>
            </td>
            <td className="px-2 py-2 align-top">{r.type}</td>
            <td className="px-2 py-2 align-top">{r.appliesTo}</td>
            <td className="px-2 py-2 align-top">{r.required}</td>
            <td className="px-2 py-2 align-top">{r.offset}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <p className="text-[12.5px] text-bpn-ink mt-3">
      <strong>Note:</strong> {IZ_PROGRAMS_NOTE}
    </p>
    <p className="text-[12px] text-bpn-muted mt-2">Source: {IZ_PROGRAMS_SOURCE}</p>
  </div>
);
