"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";

/** The report's pages. Findings is the home page; the story map is a separate static page. */
const PAGES = [
  { href: "/", label: "Findings" },
  { href: "/data/", label: "Data" },
  { href: "/memo/", label: "Memo" },
  { href: "/faq/", label: "FAQ" },
  { href: "/timeline/", label: "Timeline" },
  { href: "/story/", label: "Story map", external: true },
];

/** The sections of the Findings page, in reading order. */
const SECTIONS = [
  { id: "what", label: "What MIN is" },
  { id: "q1", label: "Affordable units" },
  { id: "q2", label: "Private building" },
  { id: "q3", label: "Can it work?" },
  { id: "q4", label: "Voluntary bonus" },
  { id: "q5", label: "H.O.M.E." },
  { id: "close", label: "Recommendations" },
];

const isHome = (p: string) => p === "/" || p === "";

export const SiteHeader = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const home = isHome(pathname);

  // Highlight the section being read.
  useEffect(() => {
    if (!home) return;
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-110px 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  const jump = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  };

  const isActive = (href: string) => (href === "/" ? home : pathname.startsWith(href));
  const linkCls = (on: boolean) =>
    `relative py-[19px] text-[13px] font-bold tracking-[0.02em] transition-colors ${
      on ? "text-bpn-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-bpn-green" : "text-bpn-muted hover:text-bpn-ink"
    }`;

  return (
    <header className="print:hidden sticky top-0 z-50 bg-bpn-cream border-b border-bpn-border">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between gap-4 h-14">
        <div className="flex items-center gap-3 min-w-0">
          <a href="https://buildphillynow.org/" aria-label="Build Philly Now" className="shrink-0">
            <img src="/images/bpn-logo-green.svg" alt="Build Philly Now" className="h-[26px] w-auto" />
          </a>
          <span aria-hidden className="h-5 w-px bg-bpn-border shrink-0" />
          <Link href="/" className="font-(family-name:--font-display) text-[15px] leading-tight text-bpn-ink truncate hover:text-bpn-green-dark">
            Four Years of MIN
          </Link>
        </div>

        <nav className="hidden md:flex items-stretch gap-6" aria-label="Pages">
          {PAGES.map((p) =>
            p.external ? (
              <a key={p.href} href={p.href} className={linkCls(false)}>{p.label}</a>
            ) : (
              <Link key={p.href} href={p.href} className={linkCls(isActive(p.href))} aria-current={isActive(p.href) ? "page" : undefined}>
                {p.label}
              </Link>
            ),
          )}
        </nav>

        <button className="md:hidden p-2 -mr-2 shrink-0" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {home && (
        <div className="border-t border-bpn-border bg-bpn-card/60">
          <nav aria-label="On this page" className="max-w-5xl mx-auto px-4 flex gap-5 overflow-x-auto whitespace-nowrap [scrollbar-width:none] h-9 items-center">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={jump(s.id)}
                className={`text-[11px] font-bold uppercase tracking-[0.1em] ${active === s.id ? "text-bpn-green-dark" : "text-bpn-muted hover:text-bpn-ink"}`}
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>
      )}

      {menuOpen && (
        <nav className="md:hidden border-t border-bpn-border bg-bpn-card" aria-label="Pages">
          {PAGES.map((p) => (
            <a
              key={p.href}
              href={p.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-4 py-3 text-[15px] font-bold border-b border-bpn-border ${!p.external && isActive(p.href) ? "text-bpn-green-dark" : "text-bpn-ink"}`}
            >
              {p.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
