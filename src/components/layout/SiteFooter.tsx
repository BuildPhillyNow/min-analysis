export const SiteFooter = () => (
  <footer className="print:hidden border-t-[3px] border-bpn-ink mt-4">
    <div className="max-w-5xl mx-auto px-4 pt-6 pb-10 flex flex-col md:flex-row md:items-start justify-between gap-6 text-[13px] text-bpn-muted">
      <div>
        <img src="/images/bpn-logo-green.svg" alt="Build Philly Now" className="h-7 w-auto mb-3" />
        <p className="max-w-md">
          An analysis of Philadelphia&rsquo;s Mixed Income Neighborhoods overlay and housing construction inside it.
          Questions: <a href="mailto:jon@buildphillynow.org" className="text-bpn-green-dark underline">jon@buildphillynow.org</a>
        </p>
        <p className="mt-2">&copy; {new Date().getFullYear()} Build Philly Now</p>
      </div>
      <div className="flex flex-col items-start gap-2">
        <a href="https://buildphillynow.org/research/" className="text-bpn-green-dark underline">All Build Philly Now research</a>
        <a href="https://buildphillynow.org/research/toc/" className="text-bpn-green-dark underline">Transit-Oriented Communities scenarios</a>
        <a
          href="https://phlcouncil.com/council-members/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block bg-bpn-green hover:bg-bpn-green-dark text-white px-4 py-2 rounded text-sm font-bold"
        >
          Contact your Council member
        </a>
      </div>
    </div>
  </footer>
);
