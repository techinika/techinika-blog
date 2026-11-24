import OpportunityDetailPage from "@/components/pages/opportunities/OneOpportunityPage";
import { baseUrl, defaultTags, normalizeHttpUrl, serializeJsonLd } from "@/lib/utils";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";
import Script from "next/script";

export const revalidate = 60;

export const dynamicParams = true;

function stripHtml(text?: string | null): string {
  if (!text) return "";
  return text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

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
  const title = `${opportunity.title} - ${opportunity.type} at ${companyName} | Techinika`;
  const description =
    opportunity?.seo_description ||
    stripHtml(opportunity?.description || opportunity?.full_description).slice(
      0,
      160,
    ) ||
    `${opportunity.title} - ${opportunity.type} opportunity at ${companyName}.`;

  return {
    title,
    description,
    keywords: [...(opportunity?.tags ?? []), ...defaultTags],
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: `${baseUrl}/opportunities/${opportunity?.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/opportunities/${opportunity?.slug}`,
      siteName: "Techinika",
      locale: "en_RW",
      type: "article",
      publishedTime: opportunity.created_at,
      modifiedTime: opportunity.updated_at,
      images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${baseUrl}/techinika.png`],
    },
  };
}

async function page({ params }: { params: Promise<{ opportunity: string }> }) {
  const { opportunity: oppSlug } = await params;
  const [opportunity, latestArticles] = await Promise.all([
    getOneOpportunity(oppSlug),
    getLatestArticles(),
  ]);

  if (!opportunity) {
    notFound();
  }

  const cleanDesc =
    opportunity?.seo_description ||
    stripHtml(opportunity?.full_description || opportunity?.description).slice(
      0,
      200,
    );
  const companyUrl = normalizeHttpUrl(opportunity?.company?.website);

  const opportunitySchema = {
    "@context": "https://schema.org",
    "@type": opportunity?.type === "Job" ? "JobPosting" : "CreativeWork",
    ...(opportunity?.type === "Job"
      ? {
          title: opportunity?.title,
          description: cleanDesc,
          datePosted: opportunity?.created_at,
          validThrough: opportunity?.expires_at || undefined,
          hiringOrganization: opportunity?.company
            ? {
                "@type": "Organization",
                name: opportunity?.company?.name,
                ...(companyUrl ? { url: companyUrl } : {}),
              }
            : undefined,
          jobLocation: opportunity?.location
            ? {
                "@type": "Place",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: opportunity?.location,
                },
              }
            : undefined,
          employmentType: opportunity?.type,
          ...(opportunity?.benefits ? { benefits: opportunity?.benefits } : {}),
          ...(opportunity?.salary ? { estimatedSalary: opportunity?.salary } : {}),
        }
      : {
          name: opportunity?.title,
          description: cleanDesc,
          dateCreated: opportunity?.created_at,
          dateModified: opportunity?.updated_at,
          author: opportunity?.company
            ? { "@type": "Organization", name: opportunity?.company?.name }
            : undefined,
        }),
    url: `${baseUrl}/opportunities/${oppSlug}`,
  };

  return (
    <div>
      <Script
        id="opportunity-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(opportunitySchema) }}
      />
      <OpportunityDetailPage
        oppo={oppSlug}
        initialOpportunity={opportunity}
        initialLatestArticles={latestArticles ?? []}
      />
    </div>
  );
}

export default page;
