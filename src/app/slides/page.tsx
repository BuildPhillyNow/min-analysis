import { PageSection } from "@/components/layout/PageSection";
import { DID, UNIT_LOSS, UNIT_PRODUCTION, MIN_PIPELINE } from "@/data/min-stats";
import { MIHB_CUMULATIVE, CUMULATIVE_COMPARISON, LOST_REVENUE } from "@/data/mihb-stats";

const fmt = (n: number) => n.toLocaleString();

interface SlideProps {
  number: number;
  title: string;
  children: React.ReactNode;
  dark?: boolean;
}

function Slide({ number, title, children, dark }: SlideProps) {
  return (
    <div
      className={`min-h-[520px] rounded-2xl p-8 md:p-12 flex flex-col justify-between mb-8 shadow-lg ${
        dark ? "bg-bpn-dark text-white" : "bg-white text-gray-900 border border-gray-200"
      }`}
    >
      <div>
        <div className={`text-xs uppercase tracking-widest mb-4 ${dark ? "text-gray-400" : "text-gray-500"}`}>
          {number > 0 ? `Slide ${number}` : ""}
        </div>
        <h2 className="font-(family-name:--font-display) text-2xl md:text-3xl font-black mb-6 leading-tight">
          {title}
        </h2>
        <div className="space-y-4">{children}</div>
      </div>
      <div className={`flex items-center gap-2 mt-8 pt-4 border-t ${dark ? "border-white/20" : "border-gray-200"}`}>
        <img src="/images/bpn-icon-green.png" alt="BPN" className="h-6" />
        <span className={`text-xs ${dark ? "text-gray-400" : "text-gray-500"}`}>
          Build Philly Now &middot; MIN Impact Analysis &middot; March 2026
        </span>
      </div>
    </div>
  );
}

export default function SlidesPage() {
  return (
    <>
      <div className="bg-bpn-cream py-6 print:hidden">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-sm text-gray-600">
            Presentation slides — scroll to view. Each card is one slide.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Title Slide */}
        <Slide number={0} title="" dark>
          <div className="text-center py-8">
            <p className="text-sm uppercase tracking-widest text-gray-400 mb-4">
              Build Philly Now &middot; March 2026
            </p>
            <h1 className="font-(family-name:--font-display) text-4xl md:text-5xl font-black leading-tight mb-4">
              The Mixed-Income Neighborhoods Overlay
            </h1>
            <h2 className="font-(family-name:--font-display) text-2xl md:text-3xl font-bold text-min-red mb-6">
              A Parcel-Level Impact Analysis
            </h2>
            <p className="text-gray-300 text-lg">
              {fmt(DID.totalPermits)} permits analyzed &middot; Jan 2019 – Dec 2025 &middot; Council Districts 3 &amp; 7
            </p>
          </div>
        </Slide>

        {/* Slide 1: The Finding */}
        <Slide number={1} title={`The Policy Produced ${UNIT_LOSS.affordableUnitsProduced} Affordable Units While Deterring ${UNIT_LOSS.headlineLabel} Homes`}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-min-red-light rounded-xl p-4 text-center border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">−{DID.newConstruction.didEffect}</div>
              <div className="text-xs text-gray-600 mt-1">pp new-construction gap inside MIN vs. surrounding districts (raw within-district)</div>
            </div>
            <div className="bg-min-red-light rounded-xl p-4 text-center border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">{UNIT_LOSS.headlineLabel}</div>
              <div className="text-xs text-gray-600 mt-1">est. units never built</div>
            </div>
            <div className="bg-min-red-light rounded-xl p-4 text-center border border-red-200">
              <div className="font-(family-name:--font-display) font-black text-3xl text-min-red">{UNIT_LOSS.affordableUnitsLostLabel}</div>
              <div className="text-xs text-gray-600 mt-1">affordable units lost (20%)</div>
            </div>
            <div className="bg-gray-100 rounded-xl p-4 text-center">
              <div className="font-(family-name:--font-display) font-black text-3xl">{UNIT_LOSS.affordableUnitsProduced}</div>
              <div className="text-xs text-gray-600 mt-1">affordable units delivered</div>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-4">
            New construction of 10+ unit buildings: {DID.newConstruction.insidePreRate}/yr → {DID.newConstruction.insidePostRate}/yr inside MIN,
            vs. {DID.newConstruction.outsidePreRate}/yr → {DID.newConstruction.outsidePostRate}/yr outside.
            The raw within-district gap is {DID.newConstruction.didEffect} points; against a market-matched
            control MIN&rsquo;s isolated effect is {UNIT_LOSS.matchedControlDid.label}, about {UNIT_LOSS.newConstructionLabel} new-construction units — roughly {UNIT_LOSS.headlineLabel} with conversions.
          </p>
        </Slide>

        {/* Slide 2: Where the damage is */}
        <Slide number={2} title="52% of Lost Units Were in Transit-Oriented Zoning" dark>
          <p className="text-gray-300 mb-4">
            FAR-bonus zones (CMX-3/4/5, IRMX, ICMX) — deliberately mapped along commercial corridors
            and near transit — collapsed 68% in permits. RM-1 was flat (+1%) because small projects
            stay under the 10-unit trigger.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-xl p-4">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">−68%</div>
              <div className="text-sm text-gray-300">permit drop in FAR-bonus zones (42 → 12)</div>
              <div className="text-xs text-gray-400 mt-1">CMX-3/4/5, RMX-3, IRMX — the zones mapped for density near transit</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="font-(family-name:--font-display) font-black text-2xl">+1%</div>
              <div className="text-sm text-gray-300">RM-1 was essentially flat</div>
              <div className="text-xs text-gray-400 mt-1">Small-scale development (2–6 units) unaffected — it&rsquo;s below MIN&rsquo;s threshold</div>
            </div>
          </div>
        </Slide>

        {/* Slide 3: MIHB vs MIN */}
        <Slide number={3} title="The Voluntary Bonus Outperformed the Mandate">
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-green-50 rounded-xl p-5 border border-green-200">
              <div className="text-bpn-green font-bold text-sm mb-3">MIHB (Voluntary)</div>
              <div className="font-(family-name:--font-display) font-black text-2xl text-bpn-green">{CUMULATIVE_COMPARISON.mihb.affordableCreated}</div>
              <div className="text-sm text-gray-600">affordable units built ({CUMULATIVE_COMPARISON.mihb.affordableInPipeline} more in pipeline)</div>
              <div className="font-(family-name:--font-display) font-black text-2xl text-bpn-green mt-3">{CUMULATIVE_COMPARISON.mihb.revenueLabel}</div>
              <div className="text-sm text-gray-600">to Housing Trust Fund</div>
            </div>
            <div className="bg-min-red-light rounded-xl p-5 border border-red-200">
              <div className="text-min-red font-bold text-sm mb-3">MIN (Mandatory)</div>
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">{CUMULATIVE_COMPARISON.min.affordableDelivered}</div>
              <div className="text-sm text-gray-600">affordable units built ({CUMULATIVE_COMPARISON.min.affordableInPipeline} more in pipeline)</div>
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red mt-3">{CUMULATIVE_COMPARISON.min.revenueLabel}</div>
              <div className="text-sm text-gray-600">to Housing Trust Fund</div>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-3">
            MIN banned the fee-in-lieu option. Lost HTF revenue: {LOST_REVENUE.estimatedLostRevenueLabel} — enough for ~{fmt(LOST_REVENUE.householdsHelped)} home repair grants.
          </p>
        </Slide>

        {/* Slide 4: TOC Impact */}
        <Slide number={4} title="MIN Blocks the TOC Bill's FAR Bonus — a 1,364-Unit Floor" dark>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl text-green-400">+14,527</div>
              <div className="text-xs text-gray-400">TOC yield without MIN</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl text-min-red">−1,364</div>
              <div className="text-xs text-gray-400">FAR bonus blocked by law</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-center">
              <div className="font-(family-name:--font-display) font-black text-2xl">+13,163</div>
              <div className="text-xs text-gray-400">TOC yield with MIN (−9.4%)</div>
            </div>
          </div>
          <p className="text-gray-300 text-sm">
            §14-513(5)(a)(.2) blocks the 30% FAR bonus for CMX-3/4/5/RMX-3 inside MIN — a
            1,364-unit loss that follows directly from the statute. A behavioral deterrent
            likely adds more on top, but that estimate is being revised against the
            market-matched control and is not counted here.
          </p>
        </Slide>

        {/* Slide 5: Portland */}
        <Slide number={5} title="Portland Found a Better Way">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="text-min-red font-bold text-sm mb-2">Before (2017–2024)</div>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Permits fell 40%</li>
                <li>• Threshold gaming doubled to ~50%</li>
                <li>• 3 condos in 9 years</li>
                <li>• Investment fled to suburbs</li>
              </ul>
            </div>
            <div>
              <div className="text-bpn-green font-bold text-sm mb-2">After (2024–present)</div>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• ~$220K/unit subsidy (cheaper than standalone affordable)</li>
                <li>• Gaming returned to normal</li>
                <li>• Construction restarting</li>
                <li>• 1,967 affordable units through 2024</li>
              </ul>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-4 font-semibold">
            Oregon SB 1521 (March 2026): Unfunded IZ is now illegal. Philadelphia&rsquo;s MIN would not survive that standard.
          </p>
        </Slide>

        {/* Slide 6: Recommendations */}
        <Slide number={6} title="Recommendations" dark>
          <div className="space-y-4">
            {[
              { n: "1", title: "Fund the gap", desc: "Close the $175K–$225K per-unit affordability gap using AHTF, tax abatement savings, and PILOT revenue." },
              { n: "2", title: "Adjust rates and ratios", desc: "Align set-aside % and AMI targets with what the market can deliver given available funding." },
              { n: "3", title: "Restore fee-in-lieu + exempt TOC from FAR block", desc: "Remove the MIN exclusion in §14-513(5)(a)(.2). Restore fee option to generate HTF revenue." },
              { n: "4", title: "Require calibration studies", desc: "Biennial reviews tied to construction costs and market rents, as Oregon now requires." },
            ].map((rec) => (
              <div key={rec.n} className="flex gap-3 items-start">
                <span className="font-(family-name:--font-display) font-black text-2xl text-bpn-green shrink-0 w-8">{rec.n}</span>
                <div>
                  <span className="font-bold text-white">{rec.title}.</span>{" "}
                  <span className="text-gray-300 text-sm">{rec.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </Slide>

        {/* Closing */}
        <Slide number={7} title="">
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm uppercase tracking-widest mb-6">The Bottom Line</p>
            <h2 className="font-(family-name:--font-display) text-3xl font-black leading-tight mb-6">
              The goal of mixed-income neighborhoods is sound.<br />
              The mechanism needs to change.
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Portland found a better way. Oregon made it the law.
              Philadelphia can do the same.
            </p>
            <div className="mt-8 text-sm text-gray-500">
              buildphillynow.org &middot; jon@buildphillynow.org
            </div>
          </div>
        </Slide>
      </div>
    </>
  );
}
