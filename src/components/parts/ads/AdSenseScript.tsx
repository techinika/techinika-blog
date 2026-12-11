"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { googleAdsenseId } from "@/lib/utils";

export function AdSenseScript() {
  const pathname = usePathname() || "";

  if (pathname.startsWith("/companies/manage")) {
    return null;
  }

  return (
    <Script
      id="google-adsense"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
