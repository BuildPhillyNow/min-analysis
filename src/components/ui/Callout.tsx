interface CalloutProps {
  variant?: "info" | "warning" | "success";
  title?: string;
  children: React.ReactNode;
}

const VARIANT_STYLES = {
  info: "bg-bpn-card border-bpn-green text-bpn-ink",
  warning: "bg-bpn-card border-min-red text-bpn-ink",
  success: "bg-bpn-card border-bpn-green text-bpn-ink",
};

export const Callout = ({
  variant = "info",
  title,
  children,
}: CalloutProps) => (
  <div className={`rounded-r-md border-l-4 px-5 py-4 ${VARIANT_STYLES[variant]}`}>
    {title && (
      <p className="font-(family-name:--font-display) font-bold text-lg mb-1">
        {title}
      </p>
    )}
    <div className="text-sm leading-relaxed">{children}</div>
  </div>
);
