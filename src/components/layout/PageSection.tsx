interface PageSectionProps {
  heading?: string;
  subheading?: string;
  children: React.ReactNode;
  /** Kept for callers; report pages use one cream ground with rules between sections. */
  background?: "white" | "cream";
  id?: string;
}

export const PageSection = ({ heading, subheading, children, id }: PageSectionProps) => (
  <section id={id} className="py-10 md:py-12 border-b border-bpn-border">
    <div className="max-w-5xl mx-auto px-4">
      {heading && (
        <div className="mb-6">
          <h2 className="font-(family-name:--font-display) text-2xl md:text-[28px] leading-tight text-bpn-ink">
            {heading}
          </h2>
          {subheading && <p className="mt-2 text-bpn-muted text-lg">{subheading}</p>}
        </div>
      )}
      {children}
    </div>
  </section>
);
