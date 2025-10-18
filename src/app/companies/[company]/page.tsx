import CompanyProfilePage from "@/components/pages/OneCompanyPage";
import React from "react";

async function page({ params }: { params: Promise<{ company: string }> }) {
  const { company } = await params;
  return (
    <div>
      <CompanyProfilePage companySlug={company} />
    </div>
  );
}

export default page;
