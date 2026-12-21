import { PageHero } from "@/components/layout/PageHero";
import { PageSection } from "@/components/layout/PageSection";
import { ClaimsTimeline } from "@/components/ClaimsTimeline";

/**
 * Bills that changed MIN, what Councilmember Gauthier's office said and what the public
 * record showed, in date order. Entries live in src/data/recordTimeline.ts and timeline.ts.
 */

const TimelinePage = () => (
  <>
    <PageHero
      title="MIN: Timeline"
      subtitle="Every bill that changed the Mixed Income Neighborhoods overlay, beside what Councilmember Gauthier's office said about it and what the public record showed at the time."
    />
    <PageSection heading="From passage to four years in">
      <ClaimsTimeline />
      <p className="text-xs text-bpn-muted max-w-3xl mt-8">
        Quotations are short phrases from the cited source. The record shows what each source reported; none of it by
        itself shows what caused building to change.
      </p>
    </PageSection>
  </>
);

export default TimelinePage;
