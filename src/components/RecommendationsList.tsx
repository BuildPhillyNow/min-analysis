import { PEER_RENTS } from "@/data/iz-programs";
import calc from "@/data/generated/min-calculator.json";

const usd = (n: number) => `$${Math.round(n).toLocaleString()}`;

// Monthly gap for a new 2-bedroom: average new-building rent less the affordable rent at the chosen depth.
const rents2br = Object.values(calc.newBuildingRent.two_br);
const avgNew2br = Math.round(rents2br.reduce((sum, v) => sum + v, 0) / rents2br.length);
const gap = (amiMultiple: number) =>
  Math.max(avgNew2br - Math.round(calc.cityGross40.two_br * amiMultiple * (1 - calc.utilityAllowance)), 0);
const GAP_40 = gap(1);
const GAP_60 = gap(1.5);

interface ItemProps {
  n: number;
  title: string;
  text: string;
  children: React.ReactNode;
}

const Item = ({ n, title, text, children }: ItemProps) => (
  <div className="flex gap-3">
    <span className="font-(family-name:--font-display) text-xl text-bpn-green">{n}.</span>
    <div className={`${text} leading-relaxed text-bpn-ink`}>
      <strong>{title}</strong> {children}
    </div>
  </div>
);

/** The report's four recommendations. `text` sets the type size so the memo and the Findings page can match their own copy. */
export const RecommendationsList = ({ text = "text-[15px]" }: { text?: string }) => (
  <div className="space-y-4">
    <Item n={1} title="Fund the gap." text={text}>
      The City should pay the difference between market and affordable rent on every MIN home. In this model that is
      about <strong>{usd(GAP_40)} a month</strong> ({usd(GAP_40 * 12)} a year) for each affordable 2-bedroom. Portland
      covers its gap with a ten-year property tax exemption, and Baltimore with a property tax credit for the rent it
      costs. Philadelphia could use the Housing Trust Fund, tax exemptions or payments in lieu of taxes.
    </Item>
    <Item n={2} title="Set the rates and ratios in line with the peer cities." text={text}>
      Median gross rent in Philadelphia is {usd(PEER_RENTS.philadelphia)}. It is within about $150 of Baltimore (
      {usd(PEER_RENTS.baltimore)}), Chicago ({usd(PEER_RENTS.chicago)}) and Portland ({usd(PEER_RENTS.portland)}).
      Those cities require 10% to 20% of homes at 50% to 80% of area median income. MIN&rsquo;s 40% limit is lower than
      the base limit in all three. At 60%, the monthly gap for each affordable 2-bedroom falls from {usd(GAP_40)} to{" "}
      <strong>{usd(GAP_60)}</strong>, and a 10% share would halve the number of homes the City must fund. Portland also
      lets developers pay a fee instead of building some of the homes. MIN&rsquo;s fee covers only the last 5 of its 20
      points and needs a discretionary waiver.
    </Item>
    <Item n={3} title="Pass a state law that bars the unfunded version." text={text}>
      In March 2026 Oregon enacted SB 1521, which bars cities in the Portland region from enforcing inclusionary rules
      unless they offset the cost. Florida has required full offsets since 2019. Pennsylvania should adopt a similar
      law, so that no city can require affordable homes without paying for them.
    </Item>
    <Item n={4} title="Review the program every two years" text={text}>
      against construction costs and market rents, and publish the results.
    </Item>
    <p className={`${text} text-bpn-muted`}>
      Rents: Census Bureau American Community Survey 2025 1-year estimates, median gross rent, table B25064.
    </p>
  </div>
);
