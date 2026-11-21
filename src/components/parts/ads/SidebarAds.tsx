"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BannerAd } from "@/types/banner_ad";
import { normalizeHttpUrl } from "@/lib/utils";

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

  const validAds = ads.filter(
    (ad) =>
      Boolean(ad.image?.url || ad.image_url) &&
      Boolean(normalizeHttpUrl(ad.link_url)),
  );
  const verticalAds = validAds.filter((a) => a.banner_type === "vertical");
  const squareAds = validAds.filter((a) => a.banner_type === "square");

  if (verticalAds.length === 0 && squareAds.length === 0) return null;

  return (
    <div className="space-y-4">
      {verticalAds.length > 0 && (
        <div className="space-y-3">
          {verticalAds.map((ad) => {
            const safeHref = normalizeHttpUrl(ad.link_url)!;
            const imgSrc = (ad.image?.url || ad.image_url)!;
            return (
              <Link
                key={ad.id}
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
                onClick={() => trackAdClick(ad.id)}
              >
                <Image
                  src={imgSrc}
                  alt={ad.title || "Advertisement"}
                  width={300}
                  height={600}
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 768px) 100vw, 300px"
                  className="w-full h-auto object-cover hover:opacity-90 transition-opacity"
                />
              </Link>
            );
          })}
        </div>
      )}

      {squareAds.length > 0 && (
        <div className="grid grid-cols-1 gap-3">
          {squareAds.map((ad) => {
            const safeHref = normalizeHttpUrl(ad.link_url)!;
            const imgSrc = (ad.image?.url || ad.image_url)!;
            return (
              <Link
                key={ad.id}
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAdClick(ad.id)}
              >
                <Image
                  src={imgSrc}
                  alt={ad.title || "Advertisement"}
                  width={300}
                  height={250}
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 768px) 100vw, 300px"
                  className="w-full h-auto object-cover hover:opacity-90 transition-opacity"
                />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SidebarAds;
