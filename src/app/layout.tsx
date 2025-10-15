import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/parts/Footer";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Header } from "@/components/parts/Header";
import { NextIntlClientProvider } from "next-intl";
import { defaultTags } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Global Technology News, Trends, Startups, and Innovation | Techinika",
  description:
    "A global voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
  keywords: [...defaultTags],
  authors: [{ name: "Techinika Team" }],
  openGraph: {
    title:
      "Global Technology News, Trends, Startups, and Innovation | Techinika",
    description:
      "A global voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
    url: "https://www.techinika.com",
    siteName: "Techinika",
    images: [
      {
        url: "https://www.techinika.com/techinika.png",
        width: 1200,
        height: 630,
        alt: "Global Technology News, Trends, Startups, and Innovation | Techinika",
      },
    ],
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title:
      "Global Technology News, Trends, Startups, and Innovation | Techinika",
    description:
      "A global voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
    creator: "@techinika",
    images: ["https://www.techinika.com/techinika.png"],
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
      <body className={`antialiased`}>
        <NextIntlClientProvider>
          <Header />
          {children}
          <Footer />
        </NextIntlClientProvider>
      </body>
      <GoogleAnalytics gaId="G-KCHNK2L43X" />
    </html>
  );
}
