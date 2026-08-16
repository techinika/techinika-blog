import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/parts/navigation/Footer";
import { GoogleAnalytics } from "@next/third-parties/google";
import { defaultTags, baseUrl } from "@/lib/utils";
import { CookieConsentBanner } from "@/components/parts/miscelaneous/ConsentBanner";
import { Work_Sans } from "next/font/google";
import { TechinikaHeader } from "@/components/parts/navigation/Header";
import SubscribeModal from "@/components/parts/subscription/SubscribeModal";
import { TopBanner } from "@/components/parts/top-banner/TopBanner";
import { PWAInstallPrompt } from "@/components/ui/PWAInstallPrompt";
import { PushNotificationProvider } from "@/components/ui/PushNotificationProvider";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-work-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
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
    url: "https://techinika.com",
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
    canonical: "https://techinika.com",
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
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Techinika",
    url: "https://techinika.com",
    logo: "https://techinika.com/techinika.png",
    description: "Rwanda's #1 Tech News & Insights Platform. A Rwandan voice for technology, startups, and innovation.",
    sameAs: [
      "https://twitter.com/techinika",
      "https://www.linkedin.com/company/techinika",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "editorial@techinika.com",
      contactType: "Editorial",
    },
  };

  return (
    <html lang="en">
      <body className={`antialiased ${workSans.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <TopBanner />
        <TechinikaHeader />
        <SubscribeModal />
        <CookieConsentBanner />
        <PushNotificationProvider>
          {children}
        </PushNotificationProvider>
        <PWAInstallPrompt />
        <Footer />
      </body>
      <GoogleAnalytics gaId="G-KCHNK2L43X" />
    </html>
  );
}
