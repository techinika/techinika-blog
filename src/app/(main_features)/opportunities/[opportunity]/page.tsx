import OpportunityDetailPage from "@/components/pages/opportunities/OneOpportunityPage";
import { defaultTags } from "@/lib/utils";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { Metadata } from "next";
import React from "react";

export const revalidate = 3600;
export const dynamicParams = true;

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

  return {
    title: `${opportunity?.type} opportunity at ${opportunity?.company?.name} | ${opportunity?.title}`,
    description:
      opportunity?.seo_description ||
      `${opportunity?.title} opportunity at ${opportunity?.company?.name}.`,
    keywords: [...(opportunity?.tags ?? []), ...defaultTags],
    openGraph: {
      title: `${opportunity?.type} opportunity at ${opportunity?.company?.name} | Techinika`,
      description:
        opportunity?.seo_description ??
        `${opportunity?.type} opportunity at ${opportunity?.company?.name} | Techinika`,
      url: `https://techinika.com/opportunities/${opportunity?.slug}`,
    },
  };
}

async function page({ params }: { params: Promise<{ opportunity: string }> }) {
  const { opportunity } = await params;
  return (
    <div>
      <OpportunityDetailPage oppo={opportunity} />
    </div>
  );
}

export default page;
