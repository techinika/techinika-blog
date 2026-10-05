import CompanyProfilePage from "@/components/pages/companies/OneCompanyPage";
import { defaultTags } from "@/lib/utils";
import { getFeaturedStartups, getOneCompany } from "@/supabase/crud/GET/company";
import { getOpportunitiesByCompany } from "@/supabase/crud/GET/opportunity";
import { getArticlesByCompany } from "@/supabase/crud/GET/article-extra";
import { getCompanyEvents } from "@/supabase/crud/GET/event";
import { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import Script from "next/script";
import { generateBreadcrumbSchema } from "@/lib/breadcrumb";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const companies = await getFeaturedStartups();
    return (companies ?? []).flatMap((company: any) =>
      typeof company?.slug === "string" && company.slug.length > 0
        ? [{ company: company.slug }]
        : [],
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ company: string }>;
}): Promise<Metadata> {
  const { company: slug } = await params;
  const company = await getOneCompany(slug);

  if (!company) {
    return {
      title: "Company Not Found | Techinika",
      description:
        "The company you are looking for does not exist or is unavailable.",
    };
  }

  const title = `${company.name} | ${company.industry || "Startup"} in ${
    company.country || "Rwanda"
  } | Techinika`;
  const description =
    company.description?.slice(0, 160) ||
    `Learn more about ${company.name}, a leading ${
      company.industry?.toLowerCase() || "tech"
    } company in ${company.country || "Rwanda"}.`;

  const url = `https://techinika.com/companies/${slug}`;

  return {
    title,
    description,
    keywords: [
      company.name,
      company.industry,
      company.country,
      company?.tags,
      "Rwanda startups",
      "Tech companies",
      "Innovation Rwanda",
      ...defaultTags,
    ],
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "Techinika",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: {
      canonical: url,
    },
  };
}

async function page({ params }: { params: Promise<{ company: string }> }) {
  const { company: slug } = await params;
  const company = await getOneCompany(slug);

  if (!company) notFound();

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url: `https://techinika.com/companies/${slug}`,
    logo: company.logo_url ?? undefined,
    description: company.description ?? undefined,
    sameAs: [company.website].filter(Boolean),
  };

  const [opportunities, articles, events] = await Promise.all([
    getOpportunitiesByCompany(company.id),
    getArticlesByCompany(company.id),
    getCompanyEvents(company.id),
  ]);

  return (
    <div>
      <Script
        id="company-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbSchema([
              { name: "Home", url: "/" },
              { name: "Companies", url: "/companies" },
              { name: company.name, url: "" },
            ]),
          ),
        }}
      />
      <Script
        id="company-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <CompanyProfilePage
        company={company}
        events={events}
        articles={articles}
        opportunities={opportunities}
      />
    </div>
  );
}

export default page;
