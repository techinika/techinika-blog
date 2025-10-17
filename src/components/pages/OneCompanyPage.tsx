"use client";

import React from "react";

interface CompanyPageProps {
  company: string;
}

function OneCompanyPage({ company }: CompanyPageProps) {
  return (
    <div>
      <p>{company}</p>
    </div>
  );
}

export default OneCompanyPage;
