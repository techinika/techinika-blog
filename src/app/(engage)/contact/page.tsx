import ContactPage from "@/components/pages/ContactPage";
import { defaultTags } from "@/lib/utils";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Contact Us For Partnerships or Ideas - Techinika",
  description:
    "Get in touch with Techinika for inquiries, support, collaborations, or media requests. We're here to help you with technology insights and services.",
  keywords: [
    "Contact Techinika",
    "Tech support Rwanda",
    "Technology inquiries",
    "Tech consultancy Rwanda",
    "Techinika support",
    "Business technology questions",
    ...defaultTags,
  ],
  alternates: {
    canonical: "https://techinika.com/contact",
  },
  openGraph: {
    title: "Contact Us - Techinika",
    description:
      "Get in touch with Techinika for inquiries, support, collaborations, or media requests. We're here to help you with technology insights and services.",
    url: "https://techinika.com/contact",
    siteName: "Techinika",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us - Techinika",
    description:
      "Get in touch with Techinika for inquiries, support, collaborations, or media requests. We're here to help you with technology insights and services.",
    site: "@Techinika",
    creator: "@Techinika",
  },
};

function page() {
  return (
    <div>
      <ContactPage />
    </div>
  );
}

export default page;
