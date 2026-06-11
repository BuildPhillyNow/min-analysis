import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { Callout } from "@/components/ui/Callout";
import { DataTable } from "@/components/ui/DataTable";
import { PEER_PROGRAMS, OREGON_SB1521, POLICY_COMPARISON } from "@/data/peer-cities";

export default function PeerCitiesPage() {
  return (
    <>
      <PageHero
        title="What Other Cities Learned"
        subtitle="Portland tried unfunded inclusionary zoning. It failed. Then they funded it — and construction came back. Oregon's legislature has passed a bill to make unfunded IZ illegal. Philadelphia's MIN would not survive that standard."
      />

      {/* Portland Lead */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Portland: The Before-and-After Story
          </h2>
          <p className="text-gray-700 mb-4">
            Portland enacted an inclusionary zoning mandate in 2017 requiring 20+
            unit projects to set aside affordable units — without adequate public
            funding to offset the cost. The results mirrored Philadelphia&rsquo;s
            experience under MIN.
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-min-red-light rounded-xl p-5 border border-red-200">
              <div className="text-min-red font-bold text-sm uppercase tracking-wide mb-2">
                2017–2024: Unfunded
              </div>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-min-red font-bold mt-0.5">×</span>
                  <span>Multifamily permits fell <strong>40%</strong> from 2016 peak</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-min-red font-bold mt-0.5">×</span>
                  <span>Share of projects just under threshold <strong>doubled to ~50%</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-min-red font-bold mt-0.5">×</span>
                  <span>Investment fled to suburbs (Tigard, Vancouver waterfront)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-min-red font-bold mt-0.5">×</span>
                  <span>Condo program: <strong>3 total condos</strong> in 9 years</span>
                </li>
              </ul>
            </div>
            <div className="bg-green-50 rounded-xl p-5 border border-green-200">
              <div className="text-bpn-green font-bold text-sm uppercase tracking-wide mb-2">
                2024–Present: Fully Funded
              </div>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold mt-0.5">✓</span>
                  <span>Tax exemption expanded citywide, quintupled outside downtown</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold mt-0.5">✓</span>
                  <span>~<strong>$220K subsidy per unit</strong> — cheaper than standalone affordable buildings ($250K)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold mt-0.5">✓</span>
                  <span>Threshold gaming <strong>returned to normal</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-bpn-green font-bold mt-0.5">✓</span>
                  <span><strong>1,967 affordable units</strong> created through 2024; ~300/year projected</span>
                </li>
              </ul>
            </div>
          </div>

          <Callout variant="info" title="Affordable units are cheaper when they hitch a ride">
            <p>
              Portland&rsquo;s fully funded program produces below-market housing at
              approximately $220,000 per unit in public subsidy — compared to
              ~$250,000 per unit for 100%-affordable buildings. When affordable
              units are integrated into market-rate projects, the financing and
              construction infrastructure is already in place. The public
              contribution closes the gap between market and affordable rents
              rather than funding an entire project from scratch.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Oregon SB 1521 */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Oregon SB 1521: The Legislature Has Spoken
          </h2>
          <p className="text-gray-700 mb-4">
            On March 4, 2026, the Oregon Legislature passed SB 1521 through
            both chambers — the first state legislation in the United States to
            explicitly prohibit unfunded inclusionary zoning. The bill is awaiting
            Governor Kotek&rsquo;s signature.
          </p>

          <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-bpn-green mb-6">
            <blockquote className="text-gray-700 italic mb-2">
              &ldquo;{OREGON_SB1521.quote}&rdquo;
            </blockquote>
            <cite className="text-sm text-gray-500">
              — {OREGON_SB1521.sponsor}
            </cite>
          </div>

          <DataTable
            caption="Oregon SB 1521 key provisions"
            headers={["Provision", "Detail"]}
            rows={[
              ["Scope", OREGON_SB1521.scope],
              ["Core requirement", OREGON_SB1521.keyProvision],
              ["Rental compliance", OREGON_SB1521.complianceDeadlines.rental],
              ["Full compliance", OREGON_SB1521.complianceDeadlines.overall],
              ["Enforcement", OREGON_SB1521.enforcement],
              ["Flexibility", OREGON_SB1521.flexibility],
            ]}
          />

          <Callout variant="warning" title="Philadelphia's MIN would be illegal under Oregon law">
            <p>
              {OREGON_SB1521.philadelphiaRelevance} Philadelphia&rsquo;s MIN
              requires 20% of units at 40% AMI — a deeper affordability target
              than any of Portland&rsquo;s options — with no public subsidy
              whatsoever. Oregon concluded that this approach does not work.
            </p>
          </Callout>
        </div>
      </PageSection>

      {/* Other Cities */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Other Cities&rsquo; Experiences
          </h2>

          <div className="space-y-6">
            <div className="bg-bpn-card rounded-xl p-5">
              <h3 className="font-(family-name:--font-display) font-bold text-lg mb-2">
                Baltimore: From 34 Units in 14 Years to Auto-Calibrating Reform
              </h3>
              <p className="text-sm text-gray-700 mb-3">
                Baltimore&rsquo;s original inclusionary housing law (2007–2022)
                required affordable units but included a waiver if the city
                couldn&rsquo;t fund the gap. The city never had the money. Result:{" "}
                <strong>34 affordable units in 14 years</strong>, while $38 million
                in annual tax subsidies for market-rate development produced zero
                affordable units.
              </p>
              <p className="text-sm text-gray-700 mb-3">
                In July 2024, Baltimore reformed its law with a fundamentally
                different design. The new program requires 5% of units at 50% AMI
                plus 5% at 60% AMI for projects of 20+ units — a lower bar than
                Philadelphia&rsquo;s MIN. The key innovation is an{" "}
                <strong>annual tax credit that automatically matches the actual
                forgone rent revenue</strong> for each project. This means the
                subsidy adjusts to market conditions without requiring legislative
                action — if rents rise, the credit increases; if they fall, it
                decreases. The 30-year deed restriction is shorter than MIN&rsquo;s
                50 years but paired with real funding.
              </p>
            </div>

            <div className="bg-bpn-card rounded-xl p-5">
              <h3 className="font-(family-name:--font-display) font-bold text-lg mb-2">
                Shoreline, WA: Funded IZ Near Light Rail
              </h3>
              <p className="text-sm text-gray-700">
                Shoreline requires 20% affordable units at 70–80% AMI for all
                multifamily development near its two new light rail stations, funded
                by a 20-year property tax exemption. Four 7-story buildings are
                completed or under construction — demonstrating that mandatory IZ
                can work near transit when properly funded. Even this program has
                projects on hold due to interest rates — a reminder that funding is
                necessary but not always sufficient.
              </p>
            </div>

            <div className="bg-bpn-card rounded-xl p-5">
              <h3 className="font-(family-name:--font-display) font-bold text-lg mb-2">
                Chicago: Partial Reform, Partial Results
              </h3>
              <p className="text-sm text-gray-700 mb-3">
                Chicago&rsquo;s Affordable Requirements Ordinance requires 20% at
                60% AMI for projects of 7+ units that receive city benefits. The
                program offers a fee-in-lieu option ($175K/unit downtown, $50K in
                low-income areas) and a tax abatement (full exemption for 3 years,
                then phased reduction over 30 years).
              </p>
              <p className="text-sm text-gray-700">
                The tax abatement moves Chicago closer to funded IZ, but Sightline
                Institute assessed it as &ldquo;further from full funding&rdquo;
                than Portland or Baltimore — the abatement doesn&rsquo;t fully close
                the gap. Since 2007, the ARO has produced 2,798 affordable units,
                concentrated in the wealthiest neighborhoods where the fee is
                easiest to absorb. The lesson: partial funding produces partial
                results. The fee-in-lieu generates revenue but few on-site units
                where they&rsquo;re needed most.
              </p>
            </div>
          </div>
        </div>
      </PageSection>

      {/* Full Policy Comparison */}
      <PageSection background="cream">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Policy Comparison
          </h2>
          <p className="text-gray-700 mb-6">
            How Philadelphia&rsquo;s two programs compare to peer city approaches.
            The emerging consensus: inclusionary zoning works when funded, and fails
            when not.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-bpn-dark text-white">
                  {POLICY_COMPARISON.headers.map((h) => (
                    <th key={h} className="p-2 text-left font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {POLICY_COMPARISON.rows.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={`p-2 border-t border-gray-200 ${
                          j === 0 ? "font-semibold text-gray-800" : "text-gray-600"
                        } ${j === 4 ? "text-min-red font-medium" : ""} ${
                          j === 5 ? "text-bpn-green font-medium" : ""
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-gray-500 mt-3">
            Sources: Sightline Institute (2024, 2025, 2026); City of Portland PHB;
            Baltimore City Council; City of Shoreline; City of Chicago; City of
            Philadelphia DPD annual Mixed Income Housing Programs Reports.
          </p>
        </div>
      </PageSection>

      {/* The Emerging Standard */}
      <PageSection>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            The Emerging National Standard
          </h2>
          <p className="text-gray-700 text-lg mb-4">
            The evidence from Portland, Baltimore, Shoreline, Chicago, and now
            Oregon state law points to a clear consensus: inclusionary zoning
            produces affordable housing when it is funded, and suppresses housing
            production when it is not. Philadelphia&rsquo;s own data confirms
            this — MIHB (voluntary, funded) has produced 300 affordable units and
            $36.3M in revenue, while MIN (mandatory, unfunded) has delivered 18
            units and $0.
          </p>
          <p className="text-gray-700 text-lg">
            Oregon&rsquo;s legislature has passed a bill to prohibit unfunded IZ.
            Florida requires full cost offsets.
            Portland reformed its program and construction restarted. The path
            forward for Philadelphia is clear.
          </p>
        </div>
      </PageSection>
    </>
  );
}
