import OpportunityApplicationPage from "@/components/pages/OpportunitiesApplicationPage";
import React from "react";

async function page({ params }: { params: Promise<{ opportunity: string }> }) {
  const { opportunity } = await params;

  return (
    <div>
      <OpportunityApplicationPage opportunitySlug={opportunity} />
    </div>
  );
}

export default page;
