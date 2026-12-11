"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getActiveTopBanners } from "@/supabase/crud/GET/top_banner";
import type { TopBanner as TopBannerType } from "@/types/top_banner";
import { X } from "lucide-react";
import { normalizeHttpUrl } from "@/lib/utils";

const BANNER_VAR = "--banner-height";

function setBannerHeight(px: number) {
  document.documentElement.style.setProperty(BANNER_VAR, `${px}px`);
}

function resolveBannerHref(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  return normalizeHttpUrl(trimmed);
}

export function TopBanner() {
  const pathname = usePathname() || "";
  const isSuppressed = pathname.startsWith("/companies/manage");
  const [banners, setBanners] = useState<TopBannerType[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isSuppressed) {
      setBannerHeight(0);
      return;
    }
    let active = true;
    getActiveTopBanners()
      .then((data) => {
        if (!active) return;
        let isRecentlyDismissed = false;
        try {
          const dismissedId = localStorage.getItem("top_banner_dismissed_id");
          const dismissedTime = localStorage.getItem("top_banner_dismissed_at");
          const oneDay = 24 * 60 * 60 * 1000;
          if (
            dismissedId &&
            dismissedTime &&
            Date.now() - Number(dismissedTime) < oneDay
          ) {
            isRecentlyDismissed = true;
          }
        } catch {
          // Ignore storage failures in restricted contexts
        }
        if (isRecentlyDismissed) {
          setDismissed(true);
          setBannerHeight(0);
        }
        setBanners(data);
        setLoaded(true);
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [isSuppressed]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [banners.length]);

  useEffect(() => {
    if (isSuppressed) {
      setBannerHeight(0);
    } else if (loaded && (dismissed || banners.length === 0)) {
      setBannerHeight(0);
    } else if (bannerRef.current) {
      setBannerHeight(bannerRef.current.offsetHeight);
    }
  }, [isSuppressed, loaded, dismissed, banners.length, currentIndex]);

  const handleDismiss = () => {
    const currentBanner = banners[currentIndex];
    if (currentBanner) {
      try {
        localStorage.setItem("top_banner_dismissed_id", currentBanner.id);
        localStorage.setItem("top_banner_dismissed_at", String(Date.now()));
      } catch {
        // Ignore storage failures
      }
    }
    setDismissed(true);
  };

  if (isSuppressed || !loaded || dismissed || banners.length === 0) return null;

  const currentBanner = banners[currentIndex];
  const safeHref = resolveBannerHref(currentBanner.link_url);

  return (
    <div
      ref={bannerRef}
      className="fixed top-0 left-0 right-0 z-100 w-full px-4 py-2 text-center shadow-md"
      style={{ backgroundColor: currentBanner.background_color || "#E11D48" }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 pr-8">
        <p className="text-white text-sm md:text-base font-medium">
          <span className="font-bold">{currentBanner.title}:</span>{" "}
          {currentBanner.content}
          {safeHref && currentBanner.link_text && (
            <Link
              href={safeHref}
              className="ml-2 underline hover:text-gray-200 whitespace-nowrap"
              style={{ color: currentBanner.text_color || "#FFFFFF" }}
            >
              {currentBanner.link_text}
            </Link>
          )}
        </p>

        {banners.length > 1 && (
          <div className="hidden md:flex items-center gap-1.5">
            {banners.map((banner, idx) => (
              <button
                key={banner.id || idx}
                type="button"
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
          type="button"
          onClick={handleDismiss}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
          aria-label="Dismiss banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default TopBanner;
