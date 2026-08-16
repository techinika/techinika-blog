"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getBannerAds } from "@/supabase/crud/GET/banner_ad";
import { BannerAd } from "@/types/banner_ad";

const trackAdClick = async (adId: string) => {
  try {
    await fetch("/api/ads/track-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ad_id: adId }),
    });
  } catch (err) {
    console.error("Failed to track click:", err);
  }
};

export function HorizontalAd() {
  const [ad, setAd] = useState<BannerAd | null>(null);

  useEffect(() => {
    const loadAd = async () => {
      const ads = await getBannerAds("article_inline", 1);
      const horizontalAds = ads.filter((a) => a.banner_type === "horizontal");
      if (horizontalAds.length > 0) {
        setAd(horizontalAds[0]);
      }
    };
    loadAd();
  }, []);

  if (!ad) return null;

  return (
    <div className="my-4 px-2">
      <Link
        href={ad.link_url}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
        onClick={() => trackAdClick(ad.id)}
      >
        <Image
          src={(ad.image?.url || ad.image_url) ?? ''}
          alt={ad.title}
          width={1200}
          height={300}
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="w-full max-w-7xl mx-auto h-auto hover:opacity-90 transition-opacity"
        />
      </Link>
      {ad.description && (
        <p className="text-xs text-gray-500 text-center mt-2">
          {ad.description}
        </p>
      )}
    </div>
  );
}

export default HorizontalAd;
