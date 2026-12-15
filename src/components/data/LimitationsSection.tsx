import { E, sg } from "@/data/evidence";
import { BulletList, SectionHead, SubHead } from "./DataParts";

const Z = E.zoning;

export const LimitationsSection = () => (
  <>
    <SectionHead kicker="Limitations" title="What could change the answer" id="limitations" />
    <BulletList>
      <li>
        <strong>This is a comparison, not an experiment.</strong> MIN areas and comparable areas differ in ways sale
        prices do not capture. The boundary results above suggest that neighborhoods next to MIN had a slump of their own.
      </li>
      <li>
        <strong>Trends before MIN were not parallel.</strong> From 2016&ndash;18 to 2018&ndash;20, projects in zoning
        permits rose {Z.placebo2018.insideProjects}% inside MIN and changed {sg(Z.placebo2018.controlProjects)}% in
        comparable areas (homes: {sg(Z.placebo2018.insideHomes)}% and {sg(Z.placebo2018.controlHomes)}%). Construction
        starts show the same pattern ({E.placebo2018.insideProjects}% and {E.placebo2018.controlProjects}%). Some of the
        decline under MIN may be a return from that boom.
      </li>
      <li>
        <strong>The numbers are small.</strong> {Z.main.nInsidePost} projects of 10 or more homes have received zoning
        permits inside MIN since July 2022, and about {Math.round(E.main.projects.insidePost * 4)} have started
        construction. A few projects either way move every figure, which is why we show ranges.
      </li>
      <li>
        <strong>The abatement rush.</strong> The deadlines for the 10-year tax abatement pulled projects into 2020 to 2022
        across the city, and more so inside MIN. Our baseline leaves those years out. Including them would widen the gap
        by about two points.
      </li>
      <li>
        <strong>Permit date, not application date.</strong> MIN applies by the date a zoning application was filed. The
        data give the date the permit was issued, weeks to months later. The City numbers permits in order as
        applications arrive (ZP-2022-008600 was filed about July 18, 2022), so the results also show the gap counting only
        applications filed under MIN. Numbers from ZP-2022-008000 to -008999 are too close to the date to place. One
        example: 2520 N Front St, ZP-2022-009125, was filed after the date and provided MIN units.
      </li>
      <li>
        <strong>Missing unit counts.</strong> About one in five housing projects has no unit count and cannot be
        classified as 10 or more homes. Projects still at the zoning stage are the most likely to be missing. Permits
        from before March 2020 usually state the number of homes, but the City&rsquo;s current system seldom does, so
        later counts come mostly from Build Philly Now&rsquo;s project records. The same rule applies inside and outside
        MIN.
      </li>
    </BulletList>

    <SubHead>How we handled the records</SubHead>
    <BulletList>
      <li>
        <strong>Which permits count.</strong> Zoning permits for new buildings and additions. Permits for antennas,
        canopies, awnings and similar work are left out. Where a permit states no unit count, the count comes from Build
        Philly Now&rsquo;s project record for the parcel, unless the parcel&rsquo;s own new-construction building permit is
        plainly not housing (3300 Chestnut St, a Penn performing arts center). Repeat permits on a parcel within three
        years, and extensions, renewals and reinstatements of an earlier approval, count as one project. A new
        application for a site whose earlier approval lapsed counts as a new project, because MIN&rsquo;s effective-date
        clause exempts only a &ldquo;valid zoning permit application&rdquo; filed before July 18, 2022 (Bill No. 210633-A,
        Section 2).
      </li>
      <li>
        <strong>Repeat records.</strong> Merging repeat records for one development depends on a rule, here three years
        on the same parcel or address. The results show the gap under other rules.
      </li>
      <li>
        <strong>Renovations.</strong> A renovation of an existing apartment building counts as a project with that
        building&rsquo;s homes, though it adds none. The records do not separate these from conversions of other
        buildings into housing.
      </li>
      <li>
        <strong>University City.</strong> We draw University City with the University City District&rsquo;s boundary. The
        MIN blocks of District 3 outside it, such as Mantua and Belmont, are reported separately.
      </li>
      <li>
        <strong>Districts 4 and 8.</strong> Under the current council map, about 1,340 of the overlay&rsquo;s roughly
        38,500 parcels sit in District 4 and about 260 in District 8 (Build Philly Now parcel data, October 2026). We
        count them as inside MIN.
      </li>
    </BulletList>

    <SubHead>Corrections and withdrawn estimates</SubHead>
    <BulletList>
      <li>
        <strong>Retired parcel accounts (corrected December 15, 2026).</strong> We locate projects through the parcel
        account on their permits. When lots are merged, the City retires the old accounts, and the November 2026 version
        of this analysis dropped 266 records that named a retired account. We now locate them through the City&rsquo;s
        address service (AIS), which gives each address&rsquo;s current account. The overlay-wide gap in construction
        starts fell from 14 points to {E.main.projects.gap}, and the District 3 gap from 25 to {E.district3.projects.gap}.
        The same day, we moved the main measure from construction starts to zoning permits, because MIN applies at the
        zoning stage.
      </li>
      <li>
        <strong>Consolidated lots.</strong> The City also gives a new parcel account to a consolidated lot, so one
        building could appear as two projects. We merged 25 such duplicate permits using the street address as well as
        the parcel account.
      </li>
      <li>
        <strong>Earlier estimates withdrawn.</strong> Earlier versions of this site estimated that MIN deterred about 450
        new-construction homes, or 1,000 to 1,400 counting conversions, and estimated the Housing Trust Fund revenue lost
        as a result. We did not preserve the code behind them and could not reproduce them as stable results.
      </li>
      <li>
        <strong>Transit-Oriented Communities (/TOC) overlay.</strong> Earlier versions estimated how many homes MIN would
        cost the /TOC overlay, including a 1,364-unit loss from a statutory block on the transit floor-area bonus. We
        withdrew that estimate. &sect;14-513(5)(a)(.2) does leave MIN lots out of the 30% floor-area increase, but Table
        14-533-4 gives those lots higher limits (for CMX-3 inside /TOC, 800% of lot area against 650%), available to
        projects subject to the 20% requirement. The site now makes no unit estimate specific to transit zones.
      </li>
    </BulletList>
  </>
);
