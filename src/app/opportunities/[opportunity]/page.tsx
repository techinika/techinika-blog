import OneOpportunityPage from "@/components/pages/OneOpportunityPage";
import React from "react";

async function page({ params }: { params: Promise<{ opportunity: string }> }) {
  const { opportunity } = await params;
  return (
    <div>
      <OneOpportunityPage opportunity={opportunity} />
    </div>
  );
}

export default page;
