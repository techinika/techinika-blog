import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/parts/Footer";
import { Header } from "@/components/parts/Header";
import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Global Technology News, Trends, Startups, and Innovation | Techinika",
  description:
    "A global voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
  keywords: [
    "techinika",
    "technology",
    "startups",
    "innovation",
    "tech blog",
    "coding",
    "software development",
    "emerging tech trends",
    "future technology",
    "AI trends 2025",
    "blockchain innovation",
    "cloud computing trends",
    "global digital transformation",
    "quantum computing updates",
    "5G and beyond",
    "green technology",
    "future of work tech",
    "latest tech news",
    "breaking technology news",
    "global IT news",
    "big tech updates",
    "technology industry news",
    "cybersecurity news",
    "space technology news",
    "tech company acquisitions",
    "tech policy news",
    "software release updates",
    "global startups",
    "startup funding news",
    "tech founders stories",
    "startup tips and tricks",
    "venture capital trends",
    "tech accelerator programs",
    "scaling a tech startup",
    "startup pitch tips",
    "bootstrapping strategies",
    "startup tech stack",
    "DIY electronics projects",
    "Raspberry Pi projects",
    "Arduino tutorials",
    "3D printing guides",
    "build your own PC",
    "home automation DIY",
    "robotics for beginners",
    "coding projects for beginners",
    "IoT DIY ideas",
    "tech repair guides",
    "productivity tech tips",
    "cybersecurity best practices",
    "remote work tools",
    "digital privacy tips",
    "computer performance hacks",
    "smartphone optimization tips",
    "cloud storage tips",
    "password management tools",
    "online safety tips",
    "tech troubleshooting guides",
    "latest smartphones 2025",
    "best laptops for developers",
    "gaming accessories reviews",
    "wearable technology reviews",
    "smart home devices 2025",
    "drones buying guide",
    "VR headset reviews",
    "budget tech gadgets",
    "best noise-cancelling headphones",
    "tech unboxing videos",
    "best productivity apps",
    "AI-powered tools",
    "mobile app reviews",
    "design software tips",
    "coding software reviews",
    "free developer tools",
    "app security tips",
    "business software reviews",
    "cloud-based apps",
    "open-source software news",
    "learning to code",
    "AI career paths",
    "tech jobs in demand",
    "becoming a software developer",
    "data science careers",
    "cybersecurity careers",
    "remote tech jobs",
    "top programming languages 2025",
    "free coding resources",
    "IT certification tips",
    "metaverse technology",
    "autonomous vehicles",
    "AI in healthcare",
    "smart city innovations",
    "space exploration tech",
    "augmented reality in education",
    "wearable medical devices",
    "robotics in manufacturing",
    "nanotechnology breakthroughs",
    "AI ethics and regulations",
    "tech myths debunked",
    "best tech podcasts",
    "women in technology",
    "diversity in tech",
    "open-source contributions",
    "e-waste recycling tips",
    "tech conferences 2025",
    "remote collaboration tools",
    "tech influencer trends",
    "future of social media",
  ],
  authors: [{ name: "Techinika Team" }],
  openGraph: {
    title:
      "Global Technology News, Trends, Startups, and Innovation | Techinika",
    description:
      "A global voice for technology, startups, and innovation. Covering the latest trends, news, and know-how for a global audience.",
    url: "https://www.techinika.com", // Replace with your actual domain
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
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1268572467254702
"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
        <Header />
        {children}
        <Footer />
      </body>
      <GoogleAnalytics gaId="G-KCHNK2L43X" />
      <div className="ad-container">
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client="ca-pub-1268572467254702"
          data-ad-slot="9876543210"
        ></ins>
        <script
          dangerouslySetInnerHTML={{
            __html: "(adsbygoogle = window.adsbygoogle || []).push({});",
          }}
        />
      </div>
    </html>
  );
}
