import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DID, UNIT_LOSS, UNIT_PRODUCTION } from "@/data/min-stats";
import Link from "next/link";

const fmt = (n: number) => n.toLocaleString();

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-bpn-dark text-white py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-sm uppercase tracking-widest text-gray-400 mb-4">
            Build Philly Now &middot; Updated August 2026
          </p>
          <h1 className="font-(family-name:--font-display) text-4xl md:text-6xl font-black leading-tight mb-6">
            The Mixed-Income Neighborhoods Overlay:{" "}
            <span className="text-min-red">A Parcel-Level Impact Analysis</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-10">
            Philadelphia&rsquo;s MIN overlay imposed an unfunded 20% affordability
            mandate on new housing development of 10 or more units. Three years in,
            the policy has produced{" "}
            <strong className="text-white">{UNIT_LOSS.affordableUnitsProduced} affordable units</strong>.
            {" "}Meanwhile, an estimated{" "}
            <strong className="text-min-red">{UNIT_LOSS.headlineLabel} housing units</strong>
            {" "}that would otherwise have been built — including{" "}
            <strong className="text-min-red">{UNIT_LOSS.affordableUnitsLostLabel} affordable units</strong>
            {" "}that would have been required under MIN&rsquo;s own 20% set-aside
            — were never constructed.
          </p>

          {/* Key stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-white/10 rounded-xl p-4">
              <div className="font-(family-name:--font-display) font-black text-3xl md:text-4xl text-min-red">
                $0
              </div>
              <div className="text-xs text-gray-400 mt-1">
                contributed to the Housing Trust Fund — MIN forgoes the fee-in-lieu
                that funds affordable housing
              </div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="font-(family-name:--font-display) font-black text-3xl md:text-4xl text-min-red">
                −{UNIT_PRODUCTION.inside.declinePct}%
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Decline in housing unit production inside MIN
              </div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="font-(family-name:--font-display) font-black text-3xl md:text-4xl text-min-red">
                {UNIT_LOSS.headlineLabel}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Estimated housing units never built
              </div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="font-(family-name:--font-display) font-black text-3xl md:text-4xl text-white">
                {UNIT_LOSS.affordableUnitsProduced}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Affordable units delivered (CO issued)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is MIN */}
      <PageSection>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl md:text-3xl font-black mb-4">
            What Is the MIN Overlay?
          </h2>
          <p className="text-gray-700 mb-4">
            The Mixed-Income Neighborhoods (/MIN) overlay requires any residential
            development of 10 or more units to set aside 20% of units as affordable
            at 40% of Area Median Income — with no public subsidy to offset the cost.
            It took effect {DID.policyDate} in portions of Council Districts 3 and 7.
          </p>
          <p className="text-gray-700 mb-6">
            The policy&rsquo;s design flaw is not the goal of mixed-income neighborhoods.
            It is the expectation that private developers will absorb the full cost of
            below-market units with no public contribution. At 40% of Area Median
            Income (AMI) and current
            construction costs, the gap between market rents and affordable rents makes
            the math impossible for most projects, and the permit record now shows the
            consequence — fewer of them get built.
          </p>

          <Callout variant="warning" title="The core finding">
            <p>
              New construction of 10+ unit buildings inside MIN fell from{" "}
              {DID.newConstruction.insidePreRate} permits/year to{" "}
              {DID.newConstruction.insidePostRate}/year — a steeper drop than the{" "}
              {DID.newConstruction.outsidePreRate}-to-{DID.newConstruction.outsidePostRate}/year
              decline elsewhere in the same districts, which reflects market-wide
              headwinds (interest rates, construction costs, the abatement phase-out).
              The raw within-district gap is {DID.newConstruction.didEffect} percentage
              points, but that compares MIN&rsquo;s strong-market submarkets against the
              weaker-market parcels left outside it. Against a control matched on market
              strength, MIN&rsquo;s isolated effect is {UNIT_LOSS.matchedControlDid.label}
              {" "}— about {UNIT_LOSS.newConstructionLabel} deterred new-construction units,
              and roughly {UNIT_LOSS.headlineLabel} once conversions are counted.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Section nav */}
      <PageSection background="cream">
        <h2 className="font-(family-name:--font-display) text-2xl font-black mb-6 text-center">
          Explore the Analysis
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {[
            {
              href: "/the-evidence/",
              title: "The Evidence",
              desc: "Difference-in-differences methodology, quarterly trends, district breakdown, developer activity shift",
              color: "border-min-red",
            },
            {
              href: "/near-transit/",
              title: "Near Transit",
              desc: "How MIN blocks the transit-zone FAR bonus by statute — and why the existing TOD overlay can't offset it",
              color: "border-orange-500",
            },
            {
              href: "/the-rent-gap/",
              title: "The Rent Gap",
              desc: "What MIN requires vs. what a voucher pays vs. the market — and why vouchers, not the mandate, are what make units pencil",
              color: "border-purple-500",
            },
            {
              href: "/peer-cities/",
              title: "Peer Cities",
              desc: "Portland funded it. Baltimore failed. Chicago leaks. Oregon banned unfunded IZ entirely.",
              color: "border-blue-500",
            },
            {
              href: "/solutions/",
              title: "Solutions",
              desc: "Fund it or kill it: four evidence-based recommendations to fix MIN and unlock housing",
              color: "border-bpn-green",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`block bg-white rounded-xl border-l-4 ${card.color} p-5 shadow-sm hover:shadow-md transition-shadow`}
            >
              <h3 className="font-(family-name:--font-display) font-bold text-lg mb-2">
                {card.title}
              </h3>
              <p className="text-sm text-gray-600">{card.desc}</p>
            </Link>
          ))}
        </div>

        <div className="max-w-5xl mx-auto mt-6">
          <a
            href="https://philly-toc.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-white rounded-xl border-l-4 border-bpn-green p-5 shadow-sm hover:shadow-md transition-shadow"
          >
            <h3 className="font-(family-name:--font-display) font-bold text-lg mb-2">
              TOC Housing Yield Analysis →
            </h3>
            <p className="text-sm text-gray-600">
              How Mayor Parker&rsquo;s Transit-Oriented Communities bill would unlock
              new housing — and how MIN threatens to undermine it. Full parcel-level
              impact analysis.
            </p>
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          {[
            { href: "/memo/", label: "Policy Memo" },
            { href: "/slides/", label: "Slide Deck" },
            { href: "/data/", label: "Data Download" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2 bg-bpn-green text-white rounded-lg text-sm font-medium hover:bg-bpn-green-dark transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </PageSection>

      {/* Bottom line */}
      <PageSection>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Bottom Line
          </h2>
          <p className="text-gray-700 text-lg">
            MIN&rsquo;s unfunded affordability mandate has coincided with a{" "}
            {UNIT_PRODUCTION.inside.declinePct}% decline in housing unit production
            inside the overlay. The pre-MIN rate of{" "}
            {fmt(UNIT_PRODUCTION.inside.preRate)} units per year from large projects
            fell to {fmt(UNIT_PRODUCTION.inside.postRate)} per year. The policy has
            delivered {UNIT_LOSS.affordableUnitsProduced} affordable units while an
            estimated {UNIT_LOSS.affordableUnitsLostLabel} that would have been
            required under its own 20% set-aside were never built. The goal of
            mixed-income neighborhoods is sound. The mechanism needs to change. Other
            cities have found better approaches, and Philadelphia can too.
          </p>
          <div className="mt-6">
            <Link
              href="/the-evidence/"
              className="inline-block px-6 py-3 bg-bpn-dark text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
            >
              See the Full Evidence →
            </Link>
          </div>
        </div>
      </PageSection>
    </>
  );
}
