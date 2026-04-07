"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getActiveTopBanners } from "@/supabase/crud/GET/top_banner";
import type { TopBanner as TopBannerType } from "@/types/top_banner";
import { X } from "lucide-react";

export function TopBanner() {
  const [banners, setBanners] = useState<TopBannerType[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadBanners = async () => {
      const data = await getActiveTopBanners();
      setBanners(data);
      setIsLoading(false);
    };
    loadBanners();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 7000);

    return () => clearInterval(interval);
  }, [banners.length]);

  if (isLoading || dismissed || banners.length === 0) return null;

  const currentBanner = banners[currentIndex];

  return (
    <div
      className="relative w-full px-4 py-2.5 text-center transition-all duration-300"
      style={{ backgroundColor: currentBanner.background_color || "#E11D48" }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
        <p className="text-white text-sm md:text-base font-medium">
          <span className="font-bold">{currentBanner.title}:</span>{" "}
          {currentBanner.content}
          {currentBanner.link_url && currentBanner.link_text && (
            <Link
              href={currentBanner.link_url}
              className="ml-2 underline hover:text-gray-200"
              style={{ color: currentBanner.text_color || "#FFFFFF" }}
            >
              {currentBanner.link_text}
            </Link>
          )}
        </p>

        {banners.length > 1 && (
          <div className="hidden md:flex items-center gap-1.5 ml-4">
            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  idx === currentIndex
                    ? "bg-white w-4"
                    : "bg-white/50 hover:bg-white/75"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}

        <button
          onClick={() => setDismissed(true)}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
          aria-label="Dismiss banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default TopBanner;
