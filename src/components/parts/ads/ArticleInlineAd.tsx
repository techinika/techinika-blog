"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getArticleInlineAds } from "@/supabase/crud/GET/banner_ad";
import { BannerAd } from "@/types/banner_ad";
import { normalizeHttpUrl } from "@/lib/utils";

interface ArticleInlineAdProps {
  articleSlug?: string;
  category?: string;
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

export function ArticleInlineAd({ articleSlug, category }: ArticleInlineAdProps) {
  const [ad, setAd] = useState<BannerAd | null>(null);
  const [position, setPosition] = useState<number>(0);

  useEffect(() => {
    const loadAd = async () => {
      const ads = await getArticleInlineAds(articleSlug, category, 1);
      if (ads.length > 0) {
        setAd(ads[0]);
        setPosition(Math.floor(Math.random() * 40) + 30);
      }
    };
    loadAd();
  }, [articleSlug, category]);

  if (!ad) return null;

  const imgSrc = ad.image?.url || ad.image_url;
  const safeHref = normalizeHttpUrl(ad.link_url);
  if (!imgSrc || !safeHref) return null;

  return (
    <div className="my-6" data-ad-position={position}>
      <Link
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
        onClick={() => trackAdClick(ad.id)}
      >
        <Image
          src={imgSrc}
          alt={ad.title || "Advertisement"}
          width={1200}
          height={300}
          referrerPolicy="no-referrer"
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="w-full mx-auto h-auto hover:opacity-90 transition-opacity"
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

export default ArticleInlineAd;