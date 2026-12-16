import { ReportHeader } from "@/components/layout/ReportHeader";

interface PageHeroProps {
  title: string;
  subtitle: string;
  tag?: string;
}

export const PageHero = ({ title, subtitle, tag = "Mixed Income Neighborhoods overlay" }: PageHeroProps) => (
  <ReportHeader tag={tag} title={title}>
    <p className="text-[17px] text-bpn-ink max-w-[60ch]">{subtitle}</p>
  </ReportHeader>
);
