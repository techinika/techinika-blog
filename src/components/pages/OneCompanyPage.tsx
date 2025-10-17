"use client";

import { googleAdsenseId } from "@/lib/utils";
import React, { useEffect } from "react";

interface CompanyPageProps {
  company: string;
}

function OneCompanyPage({ company }: CompanyPageProps) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.body.appendChild(script);

    script.onload = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("Adsense push failed:", e);
      }
    };
  }, []);
  return (
    <div>
      <p>{company}</p>
    </div>
  );
}

export default OneCompanyPage;
