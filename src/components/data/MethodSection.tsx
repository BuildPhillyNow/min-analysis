import { DataTable } from "@/components/ui/DataTable";
import { ComparableAreasMap } from "@/components/ComparableAreasMap";
import { E, gapText } from "@/data/evidence";
import CMP from "@/data/generated/min-comparable.json";
import { BulletList, Note, Prose, SectionHead, SubHead, TextLink } from "./DataParts";

const Z = E.zoning;
const fmt = (n: number) => n.toLocaleString("en-US");

export const MethodSection = () => (
  <>
    <SectionHead kicker="Method" title="How we measured it" id="method" />
    <Prose>
      We asked one question: after MIN took effect, did housing projects of 10 or more homes become scarcer inside the
      overlay than in comparable parts of the city? MIN applies only to zoning applications filed on or after July 18,
      2022, so the main measure counts a project when it gets its zoning permit. Construction starts, counted by
      building permit, are a second check. We rebuilt the analysis in November 2026 and revised it on December 15, 2026
      (see Limitations).
    </Prose>

    <SubHead>Main measure: zoning permits</SubHead>
    <DataTable
      headers={["Element", "Detail"]}
      rows={[
        ["Permits", "City zoning permits for new construction or an addition. Current types: new construction, addition, gross floor area change, and combined lot line relocation and new development. Before the City's March 2020 permit system, the legacy types (ZP_ZON/USE and ZP_ZONING, work types NEWCON and ADD). Conversions that need only a change-of-use permit are not included."],
        ["Projects", "Zoning permits on the same parcel within three years of each other count as one project, dated by the first."],
        ["Homes per project", "The largest dwelling-unit count written on the project's zoning permits. If there is none, the largest unit count in Build Philly Now's project records for the parcel. Only projects of 10 or more homes count."],
        ["Time periods", `Before: ${E.baseline}. July 2020 to July 2022: the tax-abatement rush, shown but not used. Under MIN: ${E.post}.`],
        ["Inside MIN", "The permit's location is inside the MIN boundary in force on the permit date."],
        ["Comparable areas and ranges", "Defined below, and the same as in the second check."],
        ["Projects under MIN", `${Z.main.nInsidePost} inside MIN, ${Z.main.nControlPost} in comparable areas.`],
      ]}
    />

    <SubHead>Second check: construction starts</SubHead>
    <DataTable
      headers={["Element", "Detail"]}
      rows={[
        ["Projects", `${fmt(E.cohortProjects)} housing and mixed-use projects of 10 or more homes citywide that started between July 2012 and July 2026.`],
        ["What a project is", "Build Philly Now's grouping of City permits into developments. The City's records can show one development several times: once at the zoning stage and again at the building stage, or once per building permit, most often before 2020. Records on the same parcel or address that start within three years of each other are merged. A project starts on the date of its first permit, usually the zoning permit."],
        ["Homes per project", "The largest unit count on the project's permits, from City unit fields and permit text. Coverage is 76% to 82% of housing projects in every year since 2012."],
        ["Before", `${E.baseline}: the four years before the tax-abatement deadlines of 2020 and 2021 pulled projects forward.`],
        ["Under MIN", E.post],
        ["Inside MIN", "The project's parcel is inside the MIN boundary in force when the project started: the original 2022 boundary, plus the 54th to 63rd Street corridor from April 25, 2023."],
        ["Comparable areas", "Projects outside MIN in census tracts whose median home sale price per square foot, July 2016 to July 2020, falls between the 5th and 95th percentile of the tracts where MIN projects sit."],
        ["Ranges", "95% ranges from resampling census tracts 3,000 times."],
      ]}
    />

    <SubHead id="comparable-areas">What the comparable areas are</SubHead>
    <Prose>
      Every comparison on this site sets MIN against the parts of the city outside it where homes sold for about the same
      price before MIN. We ranked census tracts by median home sale price per square foot from July 2016 to July 2020. The
      comparable areas are the <strong>{CMP.tracts} tracts</strong> outside MIN priced between{" "}
      <strong>${CMP.lo} and ${CMP.hi}</strong> a square foot, the range that covers the middle 90% of MIN&rsquo;s projects.
      They hold {fmt(CMP.projects)} projects of 10 or more homes since 2016.
    </Prose>
    <ComparableAreasMap />
    <div className="mt-4" />
    <BulletList>
      <li>
        <strong>Where their projects are:</strong>{" "}
        {CMP.projectHoods.slice(0, 10).map((h) => `${h.name} (${h.projects})`).join(", ")}. Parts of Kensington outside
        MIN count as comparable.
      </li>
      <li>
        <strong>Left out as pricier than MIN:</strong> {CMP.above.slice(0, 10).join(", ")}.
      </li>
      <li>
        <strong>Left out as cheaper than MIN:</strong> {CMP.below.slice(0, 10).join(", ")}.
      </li>
      <li>
        <strong>Other definitions.</strong> Against all of the city outside MIN, the zoning-permit gap in homes is{" "}
        {gapText(Z.allOutside.units)}. In the construction-starts check, four other definitions give gaps of{" "}
        {E.gapRangeAcrossControls.projects[0]} to {E.gapRangeAcrossControls.projects[1]} points in projects: all of the
        city outside MIN, the full price range of MIN&rsquo;s projects, a narrower 10th to 90th percentile band, and
        comparable projects reweighted to match MIN&rsquo;s price mix.
      </li>
    </BulletList>
    <Note>
      Tract list with prices and sale counts: <TextLink href="/data/comparable_tracts.csv">comparable_tracts.csv</TextLink>.
      Tracts are the City&rsquo;s 2010 census tracts. A tract mostly inside MIN is left out.
    </Note>
  </>
);
