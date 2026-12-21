import { DATA_FILES } from "@/data/min-stats";
import { Note, Prose, SectionHead, SubHead, TextLink } from "./DataParts";

const EXTRA_FILES = [
  { name: "comparable_tracts.csv", description: "The census tracts we treat as comparable areas, with each tract's median home sale price per square foot and sale count, July 2016 to July 2020." },
  { name: "zoning_projects_cleaned.csv", description: "The cleaned list of zoning permits for housing projects of 10+ homes that the main measure above is built from: homes checked against the zoning text, repeat permits for one site merged, extensions merged, non-housing dropped." },
  { name: "zoning_projects_map.csv", description: "The projects on the year-by-year maps and the story map: zoning approval since July 18, 2022 inside MIN, with the date of each project's first later building permit and whether it has a certificate of occupancy." },
  { name: "toc_stations_mfl.csv", description: "The 13 Market-Frankford Line stations: homes allowed on underused lots near each, and how many of those are inside MIN." },
  { name: "neighborhoods_min.csv", description: "MIN neighborhoods: projects of 10+ homes zoned in the four years before MIN and the four years under it, the share of each inside MIN, and the monthly rent shortfall for a new 2-bedroom to reach the low end of the self-financing range." },
  { name: "conversions_hand_read.csv", description: "Every change-of-use permit we read by hand, with the evidence for the count of homes it added." },
];

const SOURCES = [
  { name: "L&I building permits", source: "City of Philadelphia CARTO (permits table)", url: "https://phl.carto.com" },
  { name: "OPA property data", source: "City of Philadelphia CARTO (opa_properties_public table)", url: "https://phl.carto.com" },
  { name: "Zoning overlays", source: "Philadelphia City Planning Commission, via OpenDataPhilly", url: "https://opendataphilly.org" },
  { name: "Council district boundaries", source: "City of Philadelphia ArcGIS (2024 redistricting boundaries)", url: "https://services.arcgis.com/fLeGjb7u4uXqeF9q/arcgis/rest/services/Council_Districts_2024/FeatureServer" },
  { name: "Affordable housing inventory", source: "City of Philadelphia (Affordable_Housing.csv)", url: "https://opendataphilly.org" },
  { name: "Mixed Income Housing Programs reports", source: "City of Philadelphia Department of Planning and Development (2019–2025)", url: "https://www.phila.gov/documents/mixed-income-housing-program-report/" },
  { name: "Portland inclusionary zoning data", source: "Sightline Institute; City of Portland Housing Bureau", url: "https://www.sightline.org/2025/11/25/portlands-inclusionary-zoning-program-is-finally-performing-new-data-suggests/" },
  { name: "Oregon SB 1521", source: "Oregon Legislative Assembly (2026)", url: "https://www.sightline.org/2026/03/05/oregons-new-path-to-inclusionary-housing-fully-funded-and-flexible/" },
];

const FileRow = ({ name, description, rows, cols, earlier }: { name: string; description: string; rows?: number; cols?: number | null; earlier?: boolean }) => (
  <div className="bpn-card !pb-4 flex items-start justify-between gap-4 !rounded-none border border-bpn-border">
    <div className="min-w-0">
      <div className="font-mono text-[13px] font-semibold text-bpn-ink break-all">
        {name}
        {earlier && <span className="ml-2 text-[10px] font-bold uppercase tracking-[0.1em] text-bpn-muted border border-bpn-border px-1.5 py-0.5 align-middle">Earlier analysis</span>}
      </div>
      <p className="text-[13.5px] leading-snug text-bpn-muted mt-1">{description.replace(/^Earlier analysis: /, "")}</p>
      {rows ? (
        <span className="text-xs text-bpn-muted">
          {rows.toLocaleString()} rows{cols ? ` × ${cols} columns` : ""}
        </span>
      ) : null}
    </div>
    <a
      href={`/data/${name}`}
      download
      className="shrink-0 px-3 py-1.5 bg-bpn-green text-white text-xs font-bold hover:bg-bpn-green-dark transition-colors"
    >
      Download
    </a>
  </div>
);

export const DownloadsSection = () => (
  <>
    <SectionHead kicker="Download" title="Data and code" id="downloads">
      The first three files were built from City permit records in November and December 2026 and are the basis of the
      current findings. The last three belong to the earlier version of the analysis and are kept for reference.
    </SectionHead>
    <a
      href="https://github.com/BuildPhillyNow/min-analysis"
      className="flex items-center justify-between gap-4 mb-5 border-l-4 border-bpn-green bg-bpn-card px-5 py-4 hover:bg-white/60"
    >
      <span>
        <span className="block font-(family-name:--font-display) text-lg text-bpn-ink">Code and data on GitHub</span>
        <span className="block text-[13.5px] text-bpn-muted">
          The scripts that build every figure on this site, with the datasets they use.
        </span>
      </span>
      <span className="shrink-0 text-sm font-bold text-bpn-green-dark">View on GitHub &rarr;</span>
    </a>
    <div className="space-y-3">
      {DATA_FILES.map((f) => (
        <FileRow key={f.name} {...f} earlier={f.description.startsWith("Earlier analysis")} />
      ))}
      {EXTRA_FILES.map((f) => (
        <FileRow key={f.name} {...f} />
      ))}
    </div>
    <Note>
      Questions about the files? Write to <TextLink href="mailto:jon@buildphillynow.org">jon@buildphillynow.org</TextLink>.
    </Note>

    <SubHead>Sources</SubHead>
    <div className="border-t-2 border-bpn-ink">
      {SOURCES.map((s) => (
        <div key={s.name} className="flex items-start justify-between gap-4 py-2.5 border-b border-bpn-border">
          <div>
            <div className="text-[14px] font-semibold text-bpn-ink">{s.name}</div>
            <div className="text-[12.5px] text-bpn-muted">{s.source}</div>
          </div>
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-[12.5px] font-bold text-bpn-green-dark underline underline-offset-2">
            Source &rarr;
          </a>
        </div>
      ))}
    </div>

    <SubHead>Questions or feedback</SubHead>
    <Prose>
      Build Philly Now prepared this analysis from public City records. The code is public on{" "}
      <TextLink href="https://github.com/BuildPhillyNow/min-analysis">GitHub</TextLink>. Two inputs are not public:
      our zoning capacity data, used in the site-by-site model, and the pro forma behind the rent estimates. Write to{" "}
      <TextLink href="mailto:jon@buildphillynow.org">jon@buildphillynow.org</TextLink>, or explore the parcel data at{" "}
      <TextLink href="https://map.buildphillynow.org">map.buildphillynow.org</TextLink>.
    </Prose>
  </>
);
