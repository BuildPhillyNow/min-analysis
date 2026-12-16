interface StatCardProps {
  value: string;
  label: string;
  detail?: string;
}

export const StatCard = ({ value, label, detail }: StatCardProps) => (
  <div className="bg-bpn-card rounded-xl p-6 text-center">
    <div className="font-(family-name:--font-display) text-3xl md:text-4xl text-bpn-green">
      {value}
    </div>
    <div className="mt-1 font-semibold text-bpn-ink text-sm uppercase tracking-wide">
      {label}
    </div>
    {detail && <div className="mt-1 text-bpn-muted text-xs">{detail}</div>}
  </div>
);
