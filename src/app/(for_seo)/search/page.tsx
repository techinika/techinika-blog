import SearchPage from "@/components/pages/SearchPage";
import { baseUrl } from "@/lib/utils";
import type { Metadata } from "next";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Search Techinika | Rwanda's Tech News & Insights",
  description:
    "Search Techinika for the latest tech news, startups, innovation, events, and opportunities in Rwanda and beyond.",
  alternates: {
    canonical: `${baseUrl}/search`,
  },
  openGraph: {
    title: "Search Techinika | Rwanda's Tech News & Insights",
    description:
      "Search Techinika for the latest tech news, startups, innovation, events, and opportunities.",
    url: `${baseUrl}/search`,
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
    images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function page() {
  return <SearchPage />;
}
