"use client";

import React from "react";

interface OpportunityPageProps {
  opportunity: string;
}

function OneOpportunityPage({ opportunity }: OpportunityPageProps) {
  return (
    <div>
      <p>{opportunity}</p>
    </div>
  );
}

export default OneOpportunityPage;
