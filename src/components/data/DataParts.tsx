import type { ReactNode } from "react";

/** Section heading in the East Callowhill style: small green kicker over a Brother 1816 title. */
export const SectionHead = ({ kicker, title, id, children }: { kicker: string; title: string; id?: string; children?: ReactNode }) => (
  <div id={id} className="scroll-mt-24 mb-5">
    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-bpn-green">{kicker}</p>
    <h2 className="font-(family-name:--font-display) text-[26px] md:text-[30px] leading-[1.08] text-bpn-ink mt-1.5">{title}</h2>
    {children && <p className="text-bpn-muted mt-2 max-w-[62ch]">{children}</p>}
  </div>
);

export const SubHead = ({ id, children }: { id?: string; children: ReactNode }) => (
  <h3 id={id} className="scroll-mt-24 font-(family-name:--font-display) text-xl leading-tight text-bpn-ink mt-10 mb-3">
    {children}
  </h3>
);

export const Prose = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`text-[15px] leading-relaxed text-bpn-ink max-w-[72ch] mb-3 ${className}`}>{children}</p>
);

export const Note = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`text-[13px] leading-relaxed text-bpn-muted max-w-[72ch] mt-3 mb-2 ${className}`}>{children}</p>
);

export const BulletList = ({ children }: { children: ReactNode }) => (
  <ul className="list-disc pl-5 text-[15px] leading-relaxed text-bpn-ink space-y-2 mb-3 max-w-[72ch] marker:text-bpn-green">{children}</ul>
);

export const TextLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} className="text-bpn-green-dark underline underline-offset-2 hover:text-bpn-green">{children}</a>
);

export type Tile = { big: string; label: ReactNode; sub?: string; red?: boolean };

/** Big green numerals under a 2px ink rule, as on the East Callowhill story map. */
export const StatTiles = ({ tiles }: { tiles: Tile[] }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
    {tiles.map((t) => (
      <div key={`${t.big}${t.label}`} className="border-t-2 border-bpn-ink pt-3">
        <div className={`font-(family-name:--font-display) text-[40px] md:text-[48px] leading-[0.95] ${t.red ? "text-min-red" : "text-bpn-green"}`}>{t.big}</div>
        <div className="text-[14px] leading-snug text-bpn-ink mt-2">{t.label}</div>
        {t.sub && <div className="text-[12px] leading-snug text-bpn-muted mt-1">{t.sub}</div>}
      </div>
    ))}
  </div>
);

export const JumpNav = ({ items }: { items: { href: string; label: string }[] }) => (
  <nav aria-label="On this page" className="flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] font-bold uppercase tracking-[0.08em]">
    {items.map((i) => (
      <a key={i.href} href={i.href} className="text-bpn-muted hover:text-bpn-green-dark">{i.label}</a>
    ))}
  </nav>
);
