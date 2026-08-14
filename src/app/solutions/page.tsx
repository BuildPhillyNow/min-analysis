import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { RECOMMENDATIONS } from "@/data/min-stats";

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        title="Fund It or Replace It"
        subtitle="The goal of mixed-income neighborhoods is sound. The mechanism needs to change. Here are four evidence-based recommendations informed by what has worked in other cities."
      />

      {/* The Fundamental Problem */}
      <PageSection>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Core Design Flaw
          </h2>
          <p className="text-gray-700 mb-4">
            MIN&rsquo;s problem is not the goal of mixed-income neighborhoods. It is
            the expectation that private developers will absorb the full cost of
            below-market units with no public contribution. At 40% AMI and current
            construction costs, the gap between market rents and affordable rents
            makes the math impossible for most projects.
          </p>
          <p className="text-gray-700 mb-4">
            Consider a 1-bedroom apartment in University City. Market rent is
            approximately $2,200/month. The maximum rent at 40% AMI is $860/month.
            That&rsquo;s a gap of $1,340/month per unit — $16,080 per year. Over
            MIN&rsquo;s 50-year compliance period, the present value of that gap is
            approximately $175,000–$225,000 per affordable unit, depending on
            discount rate assumptions.
          </p>
          <p className="text-gray-700">
            For a 50-unit project required to set aside 10 units at 40% AMI, that
            represents $1.75–$2.25 million in unfunded cost. No market-rate
            developer can absorb that without making the project unviable. The
            result is what our data shows: they don&rsquo;t build.
          </p>
        </div>
      </PageSection>

      {/* Recommendations */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-6">
            Four Recommendations
          </h2>

          <div className="space-y-6">
            {RECOMMENDATIONS.map((rec) => (
              <div key={rec.number} className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-bpn-green">
                <div className="flex items-start gap-4">
                  <div className="font-(family-name:--font-display) font-black text-3xl text-bpn-green shrink-0">
                    {rec.number}
                  </div>
                  <div>
                    <h3 className="font-(family-name:--font-display) font-bold text-xl mb-2">
                      {rec.title}
                    </h3>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {rec.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PageSection>

      {/* The Portland Model for Philadelphia */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            What Fully Funded IZ Could Look Like in Philadelphia
          </h2>
          <p className="text-gray-700 mb-6">
            Portland&rsquo;s reformed program provides a template. Adapting it to
            Philadelphia&rsquo;s context:
          </p>

          <DataTable
            caption="A funded IZ framework for Philadelphia (illustrative)"
            headers={["Element", "Current MIN", "Portland Model", "Possible Philly Reform"]}
            rows={[
              ["Set-aside", "20% at 40% AMI", "10% at 60% or 20% at 80%", "15% at 50% AMI (or tiered options)"],
              ["Public subsidy", "None", "~$220K/unit via tax exemption", "Property tax abatement + AHTF contribution"],
              ["Fee-in-lieu", "Banned", "N/A (subsidy replaces fee)", "Restore for projects that can't provide on-site"],
              ["Trigger", "10+ units", "20+ units", "15+ units (reduces small-project burden)"],
              ["Deed restriction", "50 years", "99 years (funded)", "30 years (align with Baltimore/Chicago norm)"],
              ["Calibration", "None", "Regular review", "Biennial review tied to construction cost index"],
              ["Transit interaction", "Blocks TOC FAR bonus", "Integrated with transit policy", "Exempt TOC zones or provide enhanced subsidy"],
            ]}
          />

          <div className="bg-bpn-card rounded-xl p-5 mt-6 mb-6">
            <h4 className="font-bold text-gray-800 mb-2">
              Why the deed restriction matters for financing
            </h4>
            <p className="text-sm text-gray-700 mb-2">
              MIN&rsquo;s 50-year deed restriction is longer than the 30-year norm
              used by Baltimore and Chicago. Portland and Shoreline use 99 years,
              but their programs are fully funded — the public subsidy makes the
              financing work despite the long restriction. Without funding, a
              50-year restriction on 20% of units means half a century of
              below-market revenue that cannot be refinanced or restructured. This
              exceeds typical construction loan terms (10–15 year hold) and creates
              a financing burden that compounds the unfunded affordability gap.
            </p>
            <p className="text-sm text-gray-700">
              Reducing the deed restriction to 30 years — while adding public
              funding — would align Philadelphia with the national norm, make
              projects more financeable, and still produce decades of affordability.
              If the city fully funds the program (as Portland does), a longer
              restriction becomes feasible because the subsidy closes the gap.
            </p>
          </div>

          <Callout variant="info" title="The math can work">
            <p>
              Portland&rsquo;s subsidy of ~$220,000 per affordable unit is
              comparable to the per-unit gap in Philadelphia&rsquo;s MIN zones.
              Funding sources could include: the existing Housing Trust Fund
              (already receiving $36.3M from MIHB payments), tax abatement
              savings redirected to affordable housing, PILOT revenue from
              nonprofit institutions, and state PHARE (Pennsylvania Housing
              Affordability and Rehabilitation Enhancement) funds. The city
              already has the revenue infrastructure through MIHB — MIN simply
              chose not to use it.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* What Council Can Do */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            What City Council Can Do
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-gray-800 mb-3 text-bpn-green">
                Short-term (this session)
              </h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold">1.</span>
                  <span>
                    <strong>Exempt the TOC zone from MIN&rsquo;s FAR bonus block.</strong>{" "}
                    Remove §14-513(5)(a)(.2)&rsquo;s MIN exclusion. This alone
                    restores ~1,364 housing units in the TOC bill&rsquo;s yield.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold">2.</span>
                  <span>
                    <strong>Restore the fee-in-lieu option in MIN zones.</strong>{" "}
                    Allow developers to pay into the Housing Trust Fund instead of
                    providing on-site units. This immediately generates revenue for
                    affordable housing programs while removing the construction
                    deterrent.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold">3.</span>
                  <span>
                    <strong>Commission a calibration study.</strong> Determine the
                    actual cost gap between market and affordable rents in MIN zones
                    and publish the results.
                  </span>
                </li>
              </ul>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-gray-800 mb-3 text-bpn-green">
                Medium-term (next 1–2 years)
              </h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold">4.</span>
                  <span>
                    <strong>Design a funded IZ program</strong> modeled on Portland
                    and Baltimore&rsquo;s reforms. Use property tax abatements or
                    AHTF contributions to close the affordability gap.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold">5.</span>
                  <span>
                    <strong>Adjust AMI targets and set-aside ratios</strong> to levels
                    the market can deliver with available funding. Consider tiered
                    options (Portland offers 10% at 60% AMI or 20% at 80% AMI).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold">6.</span>
                  <span>
                    <strong>Build in automatic calibration.</strong> Require biennial
                    reviews tied to construction cost indices and market rent data,
                    so the program adjusts to economic reality rather than freezing
                    development when conditions change.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </PageSection>

      {/* Bottom line */}
      <PageSection>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Choice
          </h2>
          <p className="text-gray-700 text-lg mb-4">
            The fundamental question is not whether Philadelphia should promote
            mixed-income development — it should. The question is whether the cost
            of that goal falls entirely on the private sector (producing 19 affordable
            units and deterring an estimated 1,000–1,400 more) or is shared with the public
            (producing both affordable and market-rate housing, as Portland now
            demonstrates).
          </p>
          <p className="text-gray-700 text-lg">
            Every month MIN remains unfunded, an estimated 5 large housing projects
            that would otherwise be built inside the overlay are not. Each one
            represents homes for Philadelphia families, affordable units under
            MIN&rsquo;s own 20% set-aside, and revenue for the Housing Trust Fund
            that could repair the homes of low-income homeowners. The evidence is
            clear. The models exist. The path forward is available.
          </p>
        </div>
      </PageSection>
    </>
  );
}
