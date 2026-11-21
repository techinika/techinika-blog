import AboutPage from "@/components/pages/AboutPage";
import React from "react";
import type { Metadata } from "next";
import { baseUrl } from "@/lib/utils";
import { fetchAuthors } from "@/supabase/crud/GET/author";

export const metadata: Metadata = {
  title:
    "About Techinika: Professional Storytelling Services | Rwanda Tech Platform",
  description:
    "Learn about Techinika's mission to document and promote Rwanda's vibrant technology ecosystem. We provide comprehensive bilingual (English/Kinyarwanda) content, event coverage, and corporate storytelling solutions.",

  keywords: [
    "Techinika",
    "Rwanda tech",
    "tech news Rwanda",
    "Kigali startups",
    "technology ecosystem",
    "bilingual tech media",
    "event coverage",
    "corporate storytelling",
  ],

  openGraph: {
    title: "About Techinika: Mission, Vision, and Professional Services",
    description:
      "Discover Techinika's commitment to reporting, preserving, and promoting Rwanda’s technology journey. View our bilingual (EN/RW) media and content packages.",
    url: `${baseUrl}/about`,
    siteName: "Techinika",
    locale: "en_US",
    type: "website",
  },

  alternates: {
    canonical: `${baseUrl}/about`,
  },

  twitter: {
    card: "summary_large_image",
    title: "About Techinika: Mission, Vision, and Services | Rwanda Tech",
    description:
      "We are the trusted and dynamic tech publishing platform for Rwanda, supporting visibility and collaboration across the entire technology ecosystem.",
    creator: "@techinika",
  },
};

export const revalidate = 3600;

async function page() {
  const authors = await fetchAuthors();

  return <AboutPage authors={authors ?? []} />;
}

export default page;
