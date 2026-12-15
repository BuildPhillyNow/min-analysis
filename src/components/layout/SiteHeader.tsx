"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type MouseEvent } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/#q1", label: "The Case" },
  { href: "/#q4", label: "Compare" },
  { href: "/#q5", label: "H.O.M.E." },
  { href: "/#close", label: "Solutions" },
  { href: "/faq/", label: "FAQ" },
  { href: "/data/", label: "Data" },
  { href: "/memo/", label: "Memo" },
];

export const SiteHeader = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Next's <Link href="/#q1"> doesn't scroll to the fragment when already on "/".
  // On the home page, intercept hash links and scroll the target into view ourselves
  // (scroll-padding-top in globals.css handles the sticky-header offset).
  const handleHashNav = (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
    const hashIdx = href.indexOf("#");
    if (hashIdx === -1 || pathname !== "/") return;
    const id = href.slice(hashIdx + 1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <header className="print:hidden sticky top-0 z-50 bg-bpn-cream border-b border-bpn-border">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between gap-4 h-14">
        <nav aria-label="Breadcrumb" className="text-[13px] text-bpn-muted truncate">
          <a href="https://buildphillynow.org/" className="hover:text-bpn-green-dark hover:underline">Build Philly Now</a>
          <span aria-hidden="true" className="mx-1.5">/</span>
          <a href="https://buildphillynow.org/research/" className="hover:text-bpn-green-dark hover:underline">Research</a>
          <span aria-hidden="true" className="mx-1.5">/</span>
          <Link href="/" className="text-bpn-ink hover:text-bpn-green-dark hover:underline">Mixed Income Neighborhoods</Link>
        </nav>

        {/* Desktop nav: the report pages' picker buttons */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Sections">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleHashNav(item.href)}
                className={`px-2.5 py-1 rounded border text-[13px] font-bold transition-colors ${
                  isActive
                    ? "bg-bpn-green border-bpn-green text-white"
                    : "bg-bpn-card border-bpn-border text-bpn-ink hover:border-bpn-green"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu */}
        <button
          className="lg:hidden p-2 shrink-0"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav className="lg:hidden border-t border-bpn-border bg-bpn-card">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleHashNav(item.href)}
                className={`block px-4 py-3 text-sm font-bold border-b border-bpn-border ${
                  isActive ? "text-bpn-green" : "text-bpn-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
};
