import { DataTable } from "@/components/ui/DataTable";
import { RentRungsChart } from "@/components/RentRungsChart";
import { E } from "@/data/evidence";
import calc from "@/data/generated/min-calculator.json";
import HOODS from "@/data/generated/min-neighborhoods.json";
import CONV from "@/data/generated/min-conversions.json";
import { Note, Prose, SectionHead, SubHead, TextLink } from "./DataParts";

const Z = E.zoning;
const fmt = (n: number) => n.toLocaleString("en-US");

export const PlacesSection = () => (
  <>
    <SectionHead kicker="By neighborhood" title="Where building fell, and what the rent gap is" id="neighborhoods" />
    <Prose>
      The counts below are projects of 10 or more homes with a zoning permit inside today&rsquo;s MIN boundary, placed in
      the City&rsquo;s neighborhood map (OpenDataPhilly, 159 neighborhoods). They compare the four years before MIN (
      {HOODS.periods.before}) with the four years under it ({HOODS.periods.under}). Every neighborhood with a project in
      either period is listed. These are plain counts without ranges; District 3 carries the formal test. Over the same
      periods, comparable areas fell {Math.abs(Math.round(HOODS.comparison.homesChg))}% in homes.
    </Prose>
    <DataTable
      headers={["Neighborhood", "Projects 2016–20", "Projects 2022–26", "Homes 2016–20", "Homes 2022–26", "ZIP used for rent"]}
      rows={HOODS.rows.map((r) => [r.name, String(r.projectsBefore), String(r.projectsUnder), fmt(r.homesBefore), fmt(r.homesUnder), r.zip ?? "—"])}
    />

    <SubHead id="rent-gap">Rent gap by neighborhood</SubHead>
    <Prose>
      The gap is what a new 2-bedroom would rent for at market, minus the rent MIN allows, per month. It takes four steps.
    </Prose>
    <ol className="list-decimal pl-5 text-[15px] leading-relaxed text-bpn-ink space-y-2 mb-4 max-w-[72ch] marker:font-bold marker:text-bpn-green">
      <li>
        <strong>Area rent.</strong> Zillow Observed Rent Index (ZORI), all homes plus multifamily, smoothed, by ZIP code,{" "}
        {HOODS.method.zoriMonth}. Each neighborhood takes the ZIP that covers most of its area inside MIN.
      </li>
      <li>
        <strong>New-building rent.</strong> The area rent, adjusted up to what a new 2-bedroom would rent for. Zillow&rsquo;s
        index covers every rental, old and new, so a new building rents above it. The adjustment is Build Philly
        Now&rsquo;s estimate; the model behind it is not public.
      </li>
      <li>
        <strong>MIN rent.</strong> ${fmt(HOODS.method.cityGross40_2br)} a month, the City&rsquo;s gross rent limit for a
        2-bedroom at 40% of area median income (2026 Mixed Income Housing Compliance Overview, June 3, 2026, Table 1),
        less a {Math.round(HOODS.method.utilityAllowance * 100)}% utility allowance that we assume: ${fmt(HOODS.afford2)}.
      </li>
      <li>
        <strong>Gap</strong> = new-building rent − MIN rent. Multiply by 12 for a year.
      </li>
    </ol>
    <RentRungsChart />
    <DataTable
      headers={["Neighborhood", "ZIP (share of its MIN area)", "Zillow index", "New 2-bedroom rent", `− $${fmt(HOODS.afford2)}`, "Gap a month", "Gap a year"]}
      rows={HOODS.rows.filter((r) => r.zip).map((r) => [
        r.name, `${r.zip} (${Math.round((r.zipShare ?? 0) * 100)}%)`, `$${fmt(r.zori!)}`, `$${fmt(r.rent2!)}`,
        `$${fmt(HOODS.afford2)}`, `$${fmt(r.gap2!)}`, `$${fmt(r.gap2! * 12)}`,
      ])}
    />
    <Note>
      Zillow&rsquo;s index covers every rental and does not split by bedroom, so the new-building adjustment carries the
      most weight. A different adjustment would move every gap up or down together without changing their order.
    </Note>

    <SubHead id="kpi">Projects zoned under MIN</SubHead>
    <Prose>
      This is every project of 10 or more homes inside MIN with a zoning permit issued since July 18, 2022, and an
      application filed under MIN&rsquo;s rules or too close to the date to place. Of these, {Z.kpi.private} are
      privately financed and were filed after the date, with {fmt(Z.kpi.privateHomes)} homes. We judge financing from
      the owner of record, PHFA&rsquo;s 9% tax-credit lists, the City&rsquo;s affordable housing production list, and
      PHFA and Philadelphia Authority for Industrial Development board agendas for 4% bond deals. None of these lists is
      complete, so a recent tax-credit project can be missed. Homes come from the permit or Build Philly Now&rsquo;s
      project records.
    </Prose>
    <DataTable
      headers={["Address", "Zoning permit", "Issued", "Homes", "District", "Filed", "Financing"]}
      rows={Z.kpi.projects.map((p) => [
        p.address, p.permit, p.issued, String(p.homes), String(p.district),
        p.filed === "after" ? "After July 18, 2022" : "Within days of July 18, 2022",
        p.financing === "private" ? "Private" : p.financing,
      ])}
    />

    <SubHead id="conversions">Conversions of existing buildings</SubHead>
    <Prose>
      The main count covers new buildings. Converting an existing building to homes needs only a change-of-use zoning
      permit, and the City&rsquo;s records rarely say how many homes one adds: its current permit system records the use
      (&ldquo;Multi-Family&rdquo;) without a count. We read all {CONV.read} change-of-use permits in MIN and comparable
      areas that might have added 10 or more homes, along with every other permit and rental license on each parcel, and
      counted the homes each added.
    </Prose>
    <DataTable
      headers={["", "Added 10+ homes", "Homes added", "Added fewer", "Cannot tell from City records"]}
      rows={([["Inside MIN, 2016–20", CONV.table.MIN_before], ["Inside MIN, 2022–26", CONV.table.MIN_under], ["Comparable areas, 2016–20", CONV.table.comparable_before], ["Comparable areas, 2022–26", CONV.table.comparable_under]] as const).map(([n, x]) => [
        n, String(x.big), fmt(x.bigHomes), String(x.small), String(x.unknown),
      ])}
    />
    <Note>
      No conversion of 10 or more homes inside MIN under its rules is confirmed. City records cannot size{" "}
      {CONV.minUnderUnknown.length} permits under MIN: {CONV.minUnderUnknown.map((u) => `${u.address} (${u.permit})`).join("; ")}.
      Some are use permits on new buildings already counted. Every read, with the evidence for it, is in{" "}
      <TextLink href="/data/conversions_hand_read.csv">conversions_hand_read.csv</TextLink>.
    </Note>

    <SubHead id="calculator">The rent calculator</SubHead>
    <Prose>
      The self-finance zone in the rent calculator comes from Build Philly Now&rsquo;s pro forma for one typical new
      building. The model&rsquo;s code and assumptions are not public. The inputs you can check are the neighborhood
      rents, which are Zillow&rsquo;s {calc.zoriMonth} rent index by ZIP adjusted to a new building, and the affordable
      rents, which are the City&rsquo;s 2026 gross limits (Table 1 of the June 3, 2026 Mixed Income Housing Compliance
      Overview) less a {Math.round(calc.utilityAllowance * 100)}% utility allowance. The calculator is a model estimate,
      not a count of what has been built.
    </Prose>
  </>
);
