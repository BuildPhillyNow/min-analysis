import Link from "next/link";

interface ReportHeaderProps {
  tag: string;
  title: string;
  children?: React.ReactNode;
  links?: { href: string; label: string }[];
  id?: string;
  /** Larger title block for a report's cover. */
  cover?: boolean;
}

/** The title block of a buildphillynow.org report: logo, green tag, title, lede, links, then a heavy rule. */
export const ReportHeader = ({ tag, title, children, links, id, cover }: ReportHeaderProps) => (
  <header id={id} className="border-b-[3px] border-bpn-ink">
    <div className={`max-w-5xl mx-auto px-4 pb-6 ${cover ? "pt-12 md:pt-16" : "pt-9"}`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-bpn-green">{tag}</p>
      <h1 className={`font-(family-name:--font-display) ${cover ? "text-[46px] md:text-[80px] leading-[1.02] mt-3 mb-4" : "text-[28px] md:text-[40px] leading-[1.1] mt-1.5 mb-2"} text-bpn-ink`}>
        {title}
      </h1>
      {children}
      {links && links.length > 0 && (
        <p className="text-sm mt-2">
          {links.map((l, i) => (
            <span key={l.href}>
              {i > 0 && <span className="text-bpn-muted"> &middot; </span>}
              {l.href.startsWith("http") || l.href.endsWith(".pdf") ? (
                <a href={l.href} className="text-bpn-green-dark underline">{l.label}</a>
              ) : (
                <Link href={l.href} className="text-bpn-green-dark underline">{l.label}</Link>
              )}
            </span>
          ))}
        </p>
      )}
    </div>
  </header>
);
