interface PageSectionProps {
  heading?: string;
  /** Small green line above the heading, such as "Question 1". */
  kicker?: string;
  subheading?: string;
  children: React.ReactNode;
  /** Kept for callers; report pages use one cream ground with rules between sections. */
  background?: "white" | "cream";
  id?: string;
}

export const PageSection = ({ heading, kicker, subheading, children, id }: PageSectionProps) => (
  <section id={id} className="py-10 md:py-14 border-b border-bpn-border scroll-mt-16">
    <div className="max-w-5xl mx-auto px-4">
      {heading && (
        <div className="mb-6">
          {kicker && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-bpn-green mb-1.5">{kicker}</p>}
          <h2 className="font-(family-name:--font-display) text-[26px] md:text-[34px] leading-[1.08] text-bpn-ink max-w-[26ch] md:max-w-none">
            {heading}
          </h2>
          {subheading && <p className="mt-2 text-bpn-muted text-lg">{subheading}</p>}
        </div>
      )}
      {children}
    </div>
  </section>
);
