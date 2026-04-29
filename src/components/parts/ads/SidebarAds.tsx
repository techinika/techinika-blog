"use client";

import React from "react";
import Link from "next/link";
import { BannerAd } from "@/types/banner_ad";

interface SidebarAdsProps {
  ads: BannerAd[];
}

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

export function SidebarAds({ ads }: SidebarAdsProps) {
  if (!ads || ads.length === 0) return null;

  const verticalAds = ads.filter((a) => a.banner_type === "vertical");
  const squareAds = ads.filter((a) => a.banner_type === "square");

  return (
    <div className="space-y-4">
      {verticalAds.length > 0 && (
        <div className="space-y-3">
          {verticalAds.map((ad) => (
            <Link
              key={ad.id}
              href={ad.link_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
              onClick={() => trackAdClick(ad.id)}
            >
              <img
                src={(ad.image?.url || ad.image_url) ?? ''}
                alt={ad.title}
                className="w-full object-cover hover:opacity-90 transition-opacity"
              />
            </Link>
          ))}
        </div>
      )}

      {squareAds.length > 0 && (
        <div className="grid grid-cols-1 gap-3">
          {squareAds.map((ad) => (
            <Link
              key={ad.id}
              href={ad.link_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAdClick(ad.id)}
            >
              <img
                src={(ad.image?.url || ad.image_url) ?? ''}
                alt={ad.title}
                className="h-auto object-cover hover:opacity-90 transition-opacity"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default SidebarAds;
