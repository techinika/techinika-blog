import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Footer } from "@/components/parts/navigation/Footer";
import { GoogleAnalytics } from "@next/third-parties/google";
import { defaultTags, baseUrl, serializeJsonLd } from "@/lib/utils";
import { AdSenseScript } from "@/components/parts/ads/AdSenseScript";
import { CookieConsentBanner } from "@/components/parts/miscelaneous/ConsentBanner";
import { Plus_Jakarta_Sans, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import { TechinikaHeader } from "@/components/parts/navigation/Header";
import { MobileBottomNav } from "@/components/parts/navigation/MobileBottomNav";
import SubscribeModal from "@/components/parts/subscription/SubscribeModal";
import { TopBanner } from "@/components/parts/top-banner/TopBanner";
import { PWAInstallPrompt } from "@/components/ui/PWAInstallPrompt";
import { ServiceWorkerRegistrar } from "@/components/ui/ServiceWorkerRegistrar";
import { OfflineIndicator } from "@/components/ui/OfflineIndicator";
import { FestiveExperience } from "@/components/parts/festive/FestiveExperience";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const viewport: Viewport = {
  themeColor: "#3182ce",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "Rwanda’s #1 Tech News & Insights Platform | Techinika",
  description:
    "A Rwandan voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
  keywords: [...defaultTags],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Techinika",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },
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
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${sourceSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased bg-white text-slate-900 font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
        />
        <TopBanner />
        <TechinikaHeader />
        <SubscribeModal />
        <FestiveExperience />
        <CookieConsentBanner />
        {children}
        <ServiceWorkerRegistrar />
        <OfflineIndicator />
        <PWAInstallPrompt />
        <Footer />
        <MobileBottomNav />
        <AdSenseScript />
      </body>
      <GoogleAnalytics gaId="G-KCHNK2L43X" />
    </html>
  );
}
