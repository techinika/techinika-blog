import TermsOfUsePage from "@/components/pages/legal/TermsPage";
import { baseUrl } from "@/lib/utils";
import React from "react";

export const revalidate = 86400;

export const metadata = {
  title: "Terms of Service | Techinika",
  description:
    "Review the official Terms of Service for Techinika. This document outlines the rules, responsibilities, and legal agreements governing the use of our services.",
  keywords: [
    "terms of service",
    "terms and conditions",
    "legal agreement",
    "user agreement",
    "Techinika rules",
  ],

  alternates: {
    canonical: `${baseUrl}/terms`,
  },

  openGraph: {
    title: "Terms of Service | Techinika",
    description:
      "Understand your rights and obligations when using Techinika's services. Read the full Terms of Service document here.",
    url: `${baseUrl}/terms`,
    siteName: "Techinika",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "Techinika Terms of Service",
    description:
      "Official legal terms governing the use of Techinika's platform and services.",
  },
};

function page() {
  return (
    <div>
      <TermsOfUsePage />
    </div>
  );
}

export default page;
