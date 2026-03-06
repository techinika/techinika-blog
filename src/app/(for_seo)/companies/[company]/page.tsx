import CompanyProfilePage from "@/components/pages/companies/OneCompanyPage";
import { defaultTags } from "@/lib/utils";
import { getOneCompany } from "@/supabase/crud/GET/company";
import { Metadata } from "next";
import React from "react";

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
  const { company } = await params;
  return (
    <div>
      <CompanyProfilePage companySlug={company} />
    </div>
  );
}

export default page;
