interface CalloutProps {
  variant?: "info" | "warning" | "success";
  title?: string;
  children: React.ReactNode;
}

const VARIANT_STYLES = {
  info: "border-l-bpn-green",
  warning: "border-l-min-red",
  success: "border-l-bpn-green",
};

export const Callout = ({ variant = "info", title, children }: CalloutProps) => (
  <div className={`bg-bpn-card border border-bpn-border border-l-4 px-5 py-4 text-bpn-ink ${VARIANT_STYLES[variant]}`}>
    {title && <p className="font-(family-name:--font-display) text-[17px] leading-snug mb-1.5">{title}</p>}
    <div className="text-[14px] leading-relaxed">{children}</div>
  </div>
);
