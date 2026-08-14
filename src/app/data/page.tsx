import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { DataTable } from "@/components/ui/DataTable";
import { METHODOLOGY, DATA_FILES } from "@/data/min-stats";

export default function DataPage() {
  return (
    <>
      <PageHero
        title="Data &amp; Methodology"
        subtitle="Every claim in this analysis is backed by publicly available data. Download the datasets, review the methodology, and verify the findings."
      />

      {/* Downloads */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Data Downloads
          </h2>
          <p className="text-gray-700 mb-6">
            All datasets used in this analysis are available for download. The
            enriched permit CSV is the primary dataset — it contains every building
            permit in Council Districts 3 and 7 from January 2019 through December
            2025, with MIN classification, OPA parcel data, and unit counts.
          </p>

          <div className="space-y-4">
            {DATA_FILES.map((file) => (
              <div
                key={file.name}
                className="bg-bpn-card rounded-xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="font-mono text-sm font-semibold text-gray-800">
                    {file.name}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{file.description}</p>
                  {file.rows && (
                    <span className="text-xs text-gray-500">
                      {file.rows.toLocaleString()} rows
                      {file.cols ? ` × ${file.cols} columns` : ""}
                    </span>
                  )}
                </div>
                <a
                  href={`/data/${file.name}`}
                  className="shrink-0 px-3 py-1.5 bg-bpn-green text-white rounded text-xs font-medium hover:bg-bpn-green-dark transition-colors"
                  download
                >
                  Download
                </a>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Data files will be hosted at the download links above once the site is
            deployed. For immediate access, contact{" "}
            <a href="mailto:jon@buildphillynow.org" className="underline">
              jon@buildphillynow.org
            </a>.
          </p>
        </div>
      </PageSection>

      {/* Methodology */}
      <PageSection background="cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Methodology
          </h2>

          <DataTable
            headers={["Element", "Detail"]}
            rows={[
              ["Study period", METHODOLOGY.studyPeriod],
              ["Data source", METHODOLOGY.dataSource],
              ["Treatment group", METHODOLOGY.treatment],
              ["Control group", METHODOLOGY.control],
              ["Treatment date", METHODOLOGY.treatmentDate],
              ["Large project threshold", METHODOLOGY.largeProjectThreshold],
              ["Unit count coverage", METHODOLOGY.unitCountCoverage],
              ["Counterfactual", METHODOLOGY.counterfactual],
            ]}
          />

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Difference-in-Differences Design
          </h3>
          <p className="text-gray-700 mb-3">
            The analysis compares building permits inside the MIN overlay to permits
            outside MIN but within the same council districts (CD3 and CD7). This
            within-district design controls for neighborhood-level trends, political
            attention, demographics, and market cycles. The only systematic
            difference between the two groups is MIN exposure.
          </p>
          <p className="text-gray-700 mb-3">
            Because the pre-MIN period (3.54 years) and post-MIN period (3.45 years)
            differ slightly in length, annualized rates provide a fairer comparison
            than raw counts. Only permits with confirmed unit counts of 10 or more
            are included in the primary causal analysis — these are the projects MIN
            legally regulates.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Deterrent Estimation (units, matched control)
          </h3>
          <p className="text-gray-700 mb-3">
            Housing supply is counted in units, and against a control matched on
            market strength — not just geography. MIN covers the stronger-market
            submarkets of CD3 and CD7, so the parcels left outside MIN within those
            districts are the weaker-market leftovers. Comparing the two (a naive
            within-district difference) books the whole strong-versus-weak gap as
            &ldquo;MIN&rdquo; and overstates the effect.
          </p>
          <p className="text-gray-700 mb-3">
            The headline restricts the non-MIN control to citywide parcels whose land
            value per square foot falls inside the inside-MIN band. Against that
            matched control, new construction of 10+ unit buildings was deterred by{" "}
            <strong>~450 units</strong> (a DiD of +16 to +23 percentage points), stable
            across the 10-, 20-, and 50-unit cutoffs and across outlier trimming.
            Counting conversions — which MIN also regulates — raises the total to a{" "}
            <strong>~1,000–1,400</strong> unit range, our headline for all housing
            deterred; that conversion channel is directionally clear but spikier
            (dominated by a couple of mega-conversions), so we cite it as a range.
          </p>
          <p className="text-gray-700 mb-3">
            The older within-district permit×size method — 64 lost permits times
            average project size — runs to ~1,900–3,900 units. We retain it only for
            transparency, as an upper bound: its control is the weaker-market parcels
            left outside MIN, so it overstates.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            MIN Spatial Classification
          </h3>
          <p className="text-gray-700 mb-3">
            Permits are classified as inside or outside MIN using a spatial join
            against the Philadelphia City Planning Commission&rsquo;s
            Zoning_Overlays shapefile (downloaded from OpenDataPhilly). Each
            permit&rsquo;s geocoded location is tested for containment within the
            /MIN overlay polygon.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            TOC Yield Analysis
          </h3>
          <p className="text-gray-700 mb-3">
            The forward-looking TOC impact uses a hybrid methodology:
          </p>
          <ul className="list-disc pl-5 text-gray-700 text-sm space-y-1 mb-3">
            <li>
              <strong>FAR-bonus zones (CMX-3/4/5/RMX-3) in MIN:</strong> 30% FAR
              bonus blocked by law per §14-513(5)(a)(.2). Zero additional units.
            </li>
            <li>
              <strong>Density-bonus zones (RM-1/CMX-1/CMX-2/CMX-2.5) in MIN:</strong>{" "}
              50% density bonus is legally available, but a behavioral deterrent is
              applied to projects with 10+ unit capacity. The rate used here (0.44)
              derives from the within-district comparison (expected 28.7/yr, actual
              16.0/yr) and is therefore an upper bound: the matched-control deterrent
              is smaller (~450 units citywide). This component is under revision
              against the matched control, so the behavioral share of the TOC
              estimate below should be read as provisional.
            </li>
          </ul>
          <p className="text-gray-700 mb-3">
            Parcel-level capacity uses the BPN zoning rules engine with Philadelphia
            Zoning Code dimensional standards and Eriksen &amp; Orlando (2022)
            construction cost thresholds for the cost cliff adjustment.
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            MIHB Revenue Comparison
          </h3>
          <p className="text-gray-700 mb-3">
            Lost Housing Trust Fund revenue takes only the conservative
            new-construction deterrent (~450 units) — not the full conversion-inclusive
            total — applies the ~77% fee-in-lieu share seen in citywide MIHB behavior
            (~347 units), and multiplies by the MIN fee rate ($10,900/DU for density
            zones), giving ~$3.8M. This is conservative — at the MIHB Low Income rate
            ($17,700/DU) it is ~$6.1M. The Basic Systems Repair
            Program comparison uses an average grant of ~$15,000 per household
            (program maximum: $20,000).
          </p>

          <h3 className="font-(family-name:--font-display) text-lg font-bold mt-8 mb-3">
            Limitations
          </h3>
          <ul className="list-disc pl-5 text-gray-700 text-sm space-y-2">
            <li>
              <strong>Causal identification:</strong> The DiD design assumes parallel
              trends would have continued absent MIN. The 0% growth counterfactual
              is conservative but may understate losses if the inside-MIN areas
              would have grown faster than the control group.
            </li>
            <li>
              <strong>Unit count coverage:</strong> 39% of permits have confirmed
              unit counts. The primary analysis uses only permits with ≥10 confirmed
              units. Permits without unit counts are excluded from the causal
              analysis but included in the broader context.
            </li>
            <li>
              <strong>OPA match rate:</strong> 98.9% of permit addresses matched to
              OPA records. The 1.1% unmatched are excluded from parcel-level
              analyses (zoning classification, lot size, market value).
            </li>
            <li>
              <strong>Confounding with tax abatement changes:</strong> The 10-year
              tax abatement was reduced effective January 1, 2022, and a 1%
              construction tax was imposed — six months before MIN took effect.
              The DiD design controls for this because both treatment and control
              groups face the same abatement rules. However, the interaction between
              abatement reduction and MIN is not separately identified.
            </li>
            <li>
              <strong>Small control group:</strong> The outside-MIN control within
              CD3+CD7 is smaller than the treatment group (37 vs 125 large permits
              pre-MIN), which increases variance in the DiD estimate.
            </li>
          </ul>
        </div>
      </PageSection>

      {/* Data Sources */}
      <PageSection>
        <div className="max-w-4xl mx-auto">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Data Sources
          </h2>

          <div className="space-y-3">
            {[
              {
                name: "L&I Building Permits",
                source: "City of Philadelphia CARTO (permits table)",
                url: "https://phl.carto.com",
              },
              {
                name: "OPA Property Data",
                source: "City of Philadelphia CARTO (opa_properties_public table)",
                url: "https://phl.carto.com",
              },
              {
                name: "Zoning Overlays Shapefile",
                source: "Philadelphia City Planning Commission via OpenDataPhilly",
                url: "https://opendataphilly.org",
              },
              {
                name: "Council District Boundaries",
                source: "City of Philadelphia ArcGIS (2024 redistricting boundaries)",
                url: "https://services.arcgis.com/fLeGjb7u4uXqeF9q/arcgis/rest/services/Council_Districts_2024",
              },
              {
                name: "Affordable Housing Inventory",
                source: "City of Philadelphia (Affordable_Housing.csv)",
                url: "https://opendataphilly.org",
              },
              {
                name: "Mixed Income Housing Programs Reports",
                source: "City of Philadelphia Department of Planning and Development (2019–2024)",
                url: "https://www.phila.gov/documents/mixed-income-housing-program-report/",
              },
              {
                name: "Portland IZ Program Data",
                source: "Sightline Institute; City of Portland PHB",
                url: "https://www.sightline.org/2025/11/25/portlands-inclusionary-zoning-program-is-finally-performing-new-data-suggests/",
              },
              {
                name: "Oregon SB 1521",
                source: "Oregon Legislative Assembly (2026)",
                url: "https://www.sightline.org/2026/03/05/oregons-new-path-to-inclusionary-housing-fully-funded-and-flexible/",
              },
            ].map((source) => (
              <div key={source.name} className="flex items-start justify-between gap-4 bg-bpn-card rounded-lg p-3">
                <div>
                  <div className="text-sm font-semibold text-gray-800">{source.name}</div>
                  <div className="text-xs text-gray-600">{source.source}</div>
                </div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs text-bpn-green hover:underline"
                >
                  Source →
                </a>
              </div>
            ))}
          </div>
        </div>
      </PageSection>

      {/* Contact */}
      <PageSection background="cream">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-(family-name:--font-display) text-2xl font-black mb-4">
            Questions or Feedback
          </h2>
          <p className="text-gray-700 mb-4">
            This analysis was prepared by Build Philly Now using publicly available
            data. All code, data, and methodology are available for review.
          </p>
          <p className="text-gray-700">
            Contact:{" "}
            <a href="mailto:jon@buildphillynow.org" className="text-bpn-green hover:underline font-medium">
              jon@buildphillynow.org
            </a>
          </p>
          <p className="text-gray-700 mt-2">
            Explore the data:{" "}
            <a href="https://map.buildphillynow.org" className="text-bpn-green hover:underline font-medium">
              map.buildphillynow.org
            </a>
          </p>
        </div>
      </PageSection>
    </>
  );
}
