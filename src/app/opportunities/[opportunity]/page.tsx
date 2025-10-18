import OpportunityDetailPage from "@/components/pages/OneOpportunityPage";
import React from "react";

async function page({ params }: { params: Promise<{ opportunity: string }> }) {
  const { opportunity } = await params;
  return (
    <div>
      <OpportunityDetailPage oppo={opportunity} />
    </div>
  );
}

export default page;
