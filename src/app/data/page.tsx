import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { JumpNav, StatTiles } from "@/components/data/DataParts";
import { MethodSection } from "@/components/data/MethodSection";
import { ResultsSection } from "@/components/data/ResultsSection";
import { PlacesSection } from "@/components/data/PlacesSection";
import { LimitationsSection } from "@/components/data/LimitationsSection";
import { DownloadsSection } from "@/components/data/DownloadsSection";
import { E, drop, sg, spansZero } from "@/data/evidence";
import mapData from "@/data/generated/min-map.json";

const Z = E.zoning;
const NOW = mapData.years.inside[mapData.years.inside.length - 1];
const range = (r: { gapLow: number; gapHigh: number }) =>
  `95% range ${sg(r.gapLow)} to ${r.gapHigh}${spansZero(r) ? ", which includes zero" : ""}`;

const TILES = [
  {
    big: `${Z.main.units.gap} points`,
    label: `larger drop in homes in zoning permits: ${drop(Z.main.units.insideChg)} inside MIN, ${drop(Z.main.units.controlChg)} in comparable areas`,
    sub: range(Z.main.units),
  },
  {
    big: `${Z.main.projects.gap} points`,
    label: `larger drop in projects: ${drop(Z.main.projects.insideChg)} against ${drop(Z.main.projects.controlChg)}`,
    sub: range(Z.main.projects),
  },
  {
    big: String(Z.kpi.private),
    label: "privately financed projects of 10+ homes filed under MIN's rules and zoned",
    sub: `${Z.kpi.privateHomes.toLocaleString()} homes`,
  },
  {
    big: `${NOW.completed} of ${NOW.total}`,
    label: "projects of 10+ homes with zoning approval inside MIN since July 2022 are finished (4 of them MIN projects)",
    sub: `${NOW.completedHomes} of ${NOW.totalHomes.toLocaleString()} homes`,
  },
];

const NAV = [
  { href: "#method", label: "Method" },
  { href: "#comparable-areas", label: "Comparable areas" },
  { href: "#results", label: "Results" },
  { href: "#neighborhoods", label: "Neighborhoods" },
  { href: "#rent-gap", label: "Rent gap" },
  { href: "#kpi", label: "Projects zoned" },
  { href: "#limitations", label: "Limitations" },
  { href: "#downloads", label: "Downloads" },
];

const DataPage = () => (
  <>
    <PageHero
      title="Data &amp; Methodology"
      subtitle="The datasets, code and methods behind this analysis, and the results that cut against its findings."
    />
    <PageSection>
      <StatTiles tiles={TILES} />
      <div className="mt-8 pt-4 border-t border-bpn-border">
        <JumpNav items={NAV} />
      </div>
    </PageSection>
    <PageSection>
      <MethodSection />
    </PageSection>
    <PageSection>
      <ResultsSection />
    </PageSection>
    <PageSection>
      <PlacesSection />
    </PageSection>
    <PageSection>
      <LimitationsSection />
    </PageSection>
    <PageSection>
      <DownloadsSection />
    </PageSection>
  </>
);

export default DataPage;
