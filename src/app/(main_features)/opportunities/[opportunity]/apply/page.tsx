import OpportunityApplicationPage from "@/components/pages/opportunities/OpportunitiesApplicationPage";
import { baseUrl, defaultTags } from "@/lib/utils";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ opportunity: string }>;
}): Promise<Metadata> {
  const { opportunity: oppSlug } = await params;
  const opportunity = await getOneOpportunity(oppSlug);

  if (!opportunity) {
    return {
      title: "Opportunity not found | Techinika",
      description: "This opportunity could not be found.",
    };
  }

  const companyName =
    opportunity?.company?.name ?? opportunity?.organization ?? "Techinika";

  return {
    title: `Apply for ${opportunity.type} opportunity at ${companyName} | ${opportunity.title}`,
    description:
      opportunity?.seo_description ||
      `Apply for ${opportunity.title} opportunity at ${companyName}.`,
    keywords: [...(opportunity?.tags ?? []), ...defaultTags],
    robots: { index: false },
    openGraph: {
      title: `Apply for ${opportunity.type} opportunity at ${companyName} | Techinika`,
      description:
        opportunity?.seo_description ??
        `${opportunity.type} opportunity at ${companyName} | Techinika`,
      url: `${baseUrl}/opportunities/${opportunity.slug}/apply`,
    },
  };
}

async function page({ params }: { params: Promise<{ opportunity: string }> }) {
  const { opportunity: oppSlug } = await params;
  const opportunity = await getOneOpportunity(oppSlug);

  if (!opportunity) {
    notFound();
  }

  return (
    <div>
      <OpportunityApplicationPage
        opportunitySlug={oppSlug}
        initialOpportunity={opportunity}
      />
    </div>
  );
}

export default page;
