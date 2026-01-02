import type { Metadata } from "next";
//@ts-ignore
import "./globals.css";
import { Footer } from "@/components/parts/Footer";
import { GoogleAnalytics } from "@next/third-parties/google";
import { TechinikaHeader } from "@/components/parts/Header";
import { defaultTags } from "@/lib/utils";
import { CookieConsentBanner } from "@/components/parts/ConsentBanner";
import SubscribeModal from "@/components/parts/SubscribeModal";

export const metadata: Metadata = {
  title: "Rwanda’s #1 Tech News & Insights Platform | Techinika",
  description:
    "A Rwandan voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
  keywords: [...defaultTags],
  manifest: "/manifest.json",
  authors: [{ name: "Techinika Team" }],
  openGraph: {
    title: "Rwanda’s #1 Tech News & Insights Platform | Techinika",
    description:
      "A Rwandan voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
    url: "https://www.techinika.com",
    siteName: "Techinika",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Rwanda’s #1 Tech News & Insights Platform | Techinika",
    description:
      "A Rwandan voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
    creator: "@techinika",
  },

  alternates: {
    canonical: "https://www.techinika.com",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`antialiased relative`}>
        <TechinikaHeader />
        <SubscribeModal />
        <CookieConsentBanner />
        {children}
        <Footer />
      </body>
      <GoogleAnalytics gaId="G-KCHNK2L43X" />
    </html>
  );
}
