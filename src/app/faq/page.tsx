import type { ReactNode } from "react";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { MinBillTimeline } from "@/components/MinBillTimeline";

/**
 * The finer points of /MIN that the home page leaves out: what it requires, exemptions,
 * the fee option, how it interacts with the /TOC overlay and the Mixed Income Housing
 * bonus, and every bill that has changed it. Code citations are to Title 14 as amended
 * through Bill 260517 (June 2026); bill details are in src/data/timeline.ts.
 */

interface Faq {
  id: string;
  q: string;
  a: ReactNode;
}

const REQUIREMENTS: Faq[] = [
  {
    id: "requires",
    q: "What does MIN require?",
    a: (
      <>
        <p>
          Any project that develops 10 or more homes, or 20 or more single rooms, and sits wholly or partly in the
          overlay must make 20% of them affordable (§14-533(2) and (3)). Since November 2022 this covers conversions
          as well as new buildings: Bill 220418 changed the trigger from &ldquo;construction&rdquo; to
          &ldquo;development.&rdquo;
        </p>
        <p>
          Rentals must cost no more than 30% of the income of a
          household earning 40% of the area median income and must go to such households. Homes for sale are priced
          for, and sold to, households earning up to 60%.
        </p>
        <p>
          At least 15% must be on the same site, with no exceptions. Only the last 5 percentage points can be met
          another way (next question). The ordinance itself provides no money for the affordable units.
        </p>
      </>
    ),
  },
  {
    id: "fee",
    q: "Can a developer pay a fee instead?",
    a: (
      <>
        <p>
          Only for the last 5 points. A developer can ask the Department of Planning and Development for a waiver to
          build those units off site within a half mile, or to pay into the Housing Trust Fund (§14-533(3)(b)(.1)). A
          request for the payment option is deemed granted if the department has not acted in 45 days.
        </p>
        <p>
          The payment is figured on the whole building, not on the 5 points: $9 per square foot of the maximum floor
          area allowed in the RM-2, RM-3, RM-4, RMX, IRMX and CMX-3, -4 and -5 districts, and $10,900 per allowed home
          in RM-1 and CMX-1, -2 and -2.5. Since 2024 the City is to try to spend each payment within five years in the
          same Council district (Bill 240058). MIN has raised $0 in fees so far.
        </p>
      </>
    ),
  },
  {
    id: "exempt",
    q: "Who is exempt?",
    a: (
      <>
      <p>
        Three kinds of projects are exempt:
      </p>
      <ul className="list-disc pl-5 space-y-1 text-bpn-ink text-[15px] leading-relaxed mb-3">
        <li>Projects where at least 51% of the homes meet the City&rsquo;s definition of affordable housing.</li>
        <li>Projects already bound by a recorded affordability agreement.</li>
        <li>
          Since June 2025, projects in which every home is part of a City-certified program for first-time buyers
          earning up to 100% of the area median income (Bill 250291).
        </li>
      </ul>
      <p>
        Dormitories built by schools, personal care homes and buildings less than a quarter residential are
        not counted as housing projects at all.
      </p>
      </>
    ),
  },
  {
    id: "district3",
    q: "Is there a different rule in District 3?",
    a: (
      <p>
        Yes. Since June 2023, a developer in District 3 can meet the requirement by splitting off part of the lot and
        giving it to the City, if the Planning and Development director certifies that the City will build enough
        affordable homes there. The value of the land given counts against any payment owed (Bill 230323).
      </p>
    ),
  },
];

const BONUSES: Faq[] = [
  {
    id: "toc",
    q: "Does the transit overlay (/TOC) override MIN?",
    a: (
      <>
        <p>
          Not on floor area. The /TOC overlay raises the base floor area in CMX-3, CMX-4, CMX-5 and RMX-3 by 30%,
          except on lots in MIN (§14-513(5)(a)(.2)). MIN lots use MIN&rsquo;s own floor area table instead (Table
          14-533-4), which allows at least as much: 800% for CMX-3 near transit against 650% under /TOC, 750% against
          650% in CMX-4, and 1,600% against 1,560% in CMX-5.
        </p>
        <p>
          Two /TOC rules added in June 2026 carry no MIN exception: 50% more homes on CMX-1, CMX-2, CMX-2.5 and RM-1
          lots, and a 45-foot height in CMX-1, CMX-2 and RM-1. MIN has its own density and height tables, and the
          code does not say which one controls where they differ.
        </p>
      </>
    ),
  },
  {
    id: "mihb",
    q: "Can a MIN project also earn the Mixed Income Housing bonus?",
    a: (
      <p>
        Only for affordable homes beyond what MIN already requires (§14-533(8)). The units, rooms and payments used to
        meet MIN do not count toward the voluntary bonus. Other zoning bonuses remain available unless the overlay
        says otherwise (§14-533(4)(d)); in some districts its height table allows extra height only through the
        mixed-income bonus.
      </p>
    ),
  },
  {
    id: "vouchers",
    q: "Can MIN units be rented to households with housing vouchers?",
    a: (
      <>
        <p>
          Yes, and the voucher can lift the rent above MIN&rsquo;s cap. The Department of Planning and
          Development&rsquo;s MIN fact sheet (version 2023-4) says that when an affordable unit is rented to a
          household with a Section 8 Housing Choice Voucher, the contract rent may exceed the maximum rent for as long
          as the voucher is in effect.
        </p>
        <p>
          That rule is not in any bill: none of the bills that created or amended MIN mentions vouchers. It appears to
          be City administrative policy rather than law Council passed.
        </p>
        <p>
          It matters for whether MIN units cover their costs. In all eight MIN ZIP codes this site studies, the federal voucher
          payment standard for a two-bedroom is above MIN&rsquo;s rent cap (see the{" "}
          <Link href="/#q3" className="text-bpn-green-dark underline">rent chart on the home page</Link>).
        </p>
        <p>
          The first completed MIN project leased all five of its affordable units to voucher holders, according to the
          City&rsquo;s 2024 Mixed Income Housing Program Report. In 2025, about 28% of households in all
          mixed-income units, MIN and the voluntary bonus together, used a voucher.
        </p>
      </>
    ),
  },
];

const MAP: Faq[] = [
  {
    id: "where",
    q: "Where does MIN apply?",
    a: (
      <p>
        In West Philadelphia and University City, including Mantua, which has been in the overlay since 2021; in
        Kensington and Fairhill; in Frankford, Northwood, Mayfair and Wissinoming; in part of Hunting Park; and on lots near the
        Market-Frankford Line (the L) in Council District 7 (§14-533(1)).
      </p>
    ),
  },
  {
    id: "origin",
    q: "Who wrote MIN, and what do they say now?",
    a: (
      <>
      <p>
        Councilmember Jamie Gauthier wrote the original law in tandem with then-Councilmember María Quiñones-Sánchez, and
        Council passed it on Dec. 16, 2021.
      </p>
      <p>
        In January 2023 the Inquirer reported that Quiñones-Sánchez, by then a
        mayoral candidate, had since expressed reservations because she feared it had depressed development in her
        district (
        <a
          href="https://www.inquirer.com/real-estate/housing/zoning-jamie-gauthier-affordable-housing-20230119.html"
          className="text-bpn-green-dark underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Inquirer, Jan. 19, 2023
        </a>
        ). The same story reported that developers argued MIN had chilled development in West Philadelphia, and that
        Gauthier defended it.
      </p>
      </>
    ),
  },
  {
    id: "districts",
    q: "Why are parts of Districts 4 and 8 in MIN?",
    a: (
      <>
      <p>
        Except for the District 7 rule, MIN&rsquo;s edges are drawn by street, not by Council district, so they did
        not move when the district lines did. Council passed MIN on Dec. 16, 2021, and redrew the districts on Feb. 10,
        2022 (Bill 220003).
      </p>
      <p>
        Part of Hunting Park from the original overlay now sits in District 8. Haddington, in
        District 4, came in with the April 2023 extension along Market Street, which District 4&rsquo;s Curtis Jones
        co-sponsored. A 2025 bill redrew MIN&rsquo;s illustrative maps to the new district lines (Bill 240333).
      </p>
      </>
    ),
  },
  {
    id: "toc-2026",
    q: "Did the 2026 transit overlay bill expand MIN?",
    a: (
      <p>
        No. Bill 260517 renamed the /TOD overlay to /TOC and widened its reach around L stations. Inside MIN, it
        changed only the name in the District 7 rule. MIN&rsquo;s boundaries did not change.
      </p>
    ),
  },
];

const FaqGroup = ({ items }: { items: Faq[] }) => (
  <div className="space-y-8 max-w-3xl">
    {items.map((f) => (
      <div key={f.id} id={f.id} className="scroll-mt-24">
        <h3 className="font-(family-name:--font-display) text-[19px] leading-snug text-bpn-ink mb-2">{f.q}</h3>
        <div className="text-bpn-ink text-[15px] leading-relaxed space-y-3">{f.a}</div>
      </div>
    ))}
  </div>
);

const FaqPage = () => (
  <>
    <PageHero
      title="MIN: Questions and Answers"
      subtitle="The finer points of Philadelphia&rsquo;s Mixed Income Neighborhoods overlay: what it requires, who is exempt, how it interacts with other zoning bonuses, and every bill that has changed it."
    />
    <PageSection heading="What it requires">
      <FaqGroup items={REQUIREMENTS} />
    </PageSection>
    <PageSection background="cream" heading="How it interacts with other zoning">
      <FaqGroup items={BONUSES} />
    </PageSection>
    <PageSection heading="Where it applies">
      <FaqGroup items={MAP} />
    </PageSection>
    <PageSection id="bills" background="cream" heading="Every bill that has changed MIN">
      <div className="max-w-3xl">
        <MinBillTimeline />
      </div>
    </PageSection>
  </>
);

export default FaqPage;
