interface DataTableProps {
  headers: string[];
  rows: (string | number)[][];
  caption?: string;
  highlightRow?: number;
}

/** Report-style table on a card: small muted headers over a heavy rule, thin rules between rows. */
export const DataTable = ({ headers, rows, caption, highlightRow }: DataTableProps) => (
  <div className="bpn-card overflow-x-auto">
    <table className="w-full text-[13.5px] tabular-nums border-collapse">
      {caption && (
        <caption className="text-left text-[14.5px] font-bold text-bpn-ink pb-3">{caption}</caption>
      )}
      <thead>
        <tr className="border-b-2 border-bpn-ink">
          {headers.map((h, i) => (
            <th key={i} className="px-2 py-1.5 text-left text-[11px] font-bold text-bpn-muted align-bottom">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr
            key={ri}
            className={`border-b border-bpn-border ${ri === highlightRow ? "bg-bpn-green/10 font-bold" : ""}`}
          >
            {row.map((cell, ci) => (
              <td key={ci} className="px-2 py-2 align-top">
                {typeof cell === "number" ? cell.toLocaleString() : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
