"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Pause, Play, X } from "lucide-react";
import { getFestiveOccasion, type FestiveOccasion } from "@/lib/festive";
import { FestiveCanvas } from "./FestiveCanvas";

function subscribeClientLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("popstate", callback);
  };
}

function getClientSnapshot(): string {
  if (typeof window === "undefined") return "";
  const preview =
    new URLSearchParams(window.location.search).get("festive_preview") || "";
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}|${preview}`;
}

function getServerSnapshot(): string {
  return "";
}

function OccasionCrest({ occasion }: { occasion: FestiveOccasion }) {
  if (occasion.id === "christmas") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-9 h-9 shrink-0"
        aria-hidden="true"
        fill="none"
      >
        <rect width="40" height="40" rx="10" className="fill-emerald-50" />
        <path
          d="M20 7L26 16H22.5L28 24H23L29 31H11L17 24H12L17.5 16H14L20 7Z"
          className="fill-emerald-600"
        />
        <rect x="18.5" y="31" width="3" height="3.5" rx="1" className="fill-amber-700" />
      </svg>
    );
  }

  if (occasion.id === "new-year" || occasion.id === "new-year-eve") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-9 h-9 shrink-0"
        aria-hidden="true"
        fill="none"
      >
        <rect width="40" height="40" rx="10" className="fill-indigo-50" />
        <path
          d="M20 7L22.6 15.8L31.5 14L24.8 20.5L29.5 28.5L21 24.4L17 33L16.4 23.6L8 21.5L16.2 17.5L13.5 9.5L20 15V7Z"
          className="fill-indigo-600"
        />
      </svg>
    );
  }

  if (occasion.id === "anniversary" || occasion.id === "anniversary-leadup") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-9 h-9 shrink-0"
        aria-hidden="true"
        fill="none"
      >
        <rect width="40" height="40" rx="10" className="fill-blue-50" />
        <path
          d="M12 13H28V16.5H21.8V28H18.2V16.5H12V13Z"
          className="fill-blue-600"
        />
        <circle cx="29" cy="12" r="2.5" className="fill-amber-500" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      className="w-9 h-9 shrink-0"
      aria-hidden="true"
      fill="none"
    >
      <rect width="40" height="40" rx="10" className="fill-emerald-50" />
      <path
        d="M20 9L22.4 16.6L30 19L22.4 21.4L20 29L17.6 21.4L10 19L17.6 16.6L20 9Z"
        className="fill-emerald-600"
      />
    </svg>
  );
}

export function FestiveExperience() {
  const pathname = usePathname() || "";
  const clientKey = useSyncExternalStore(
    subscribeClientLocation,
    getClientSnapshot,
    getServerSnapshot,
  );

  const isSuppressed =
    !clientKey ||
    pathname.startsWith("/companies/manage") ||
    pathname.startsWith("/offline");

  const previewParam = clientKey.includes("|") ? clientKey.split("|")[1] : "";
  const occasion = !isSuppressed
    ? getFestiveOccasion(new Date(), previewParam || null)
    : null;

  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [effectsPaused, setEffectsPaused] = useState(false);

  const storageDismissKey = occasion
    ? `techinika_festive_notice_dismissed_${occasion.storageKey}`
    : null;
  const storageModalKey = occasion
    ? `techinika_festive_modal_seen_${occasion.storageKey}`
    : null;

  let storedDismissed = false;
  if (storageDismissKey && typeof window !== "undefined") {
    try {
      storedDismissed = Boolean(window.localStorage.getItem(storageDismissKey));
    } catch {
      storedDismissed = false;
    }
  }

  const isNoticeDismissed =
    Boolean(occasion) &&
    (dismissedKey === occasion?.storageKey || (storedDismissed && !previewParam));

  // Optional non-intrusive auto-greeting on major celebration days after 10s dwell + user scroll
  useEffect(() => {
    if (!occasion || !occasion.isMajorDay || !storageModalKey || previewParam) {
      return;
    }

    try {
      if (window.localStorage.getItem(storageModalKey)) return;
    } catch {
      return;
    }

    let dwellTimer: number | null = null;
    let triggered = false;

    const scheduleGreeting = () => {
      if (triggered) return;
      triggered = true;
      dwellTimer = window.setTimeout(() => {
        try {
          if (window.localStorage.getItem(storageModalKey)) return;
          window.localStorage.setItem(storageModalKey, "1");
        } catch {
          // Ignore storage error
        }
        setModalOpen(true);
      }, 10000);
    };

    window.addEventListener("scroll", scheduleGreeting, { passive: true });
    window.addEventListener("touchstart", scheduleGreeting, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleGreeting);
      window.removeEventListener("touchstart", scheduleGreeting);
      if (dwellTimer) window.clearTimeout(dwellTimer);
    };
  }, [occasion, storageModalKey, previewParam]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  if (!occasion) return null;

  const hasAnimation = occasion.animation !== "none";
  const animationsRunning = hasAnimation && !effectsPaused && !isNoticeDismissed;

  const handleDismissNotice = () => {
    setDismissedKey(occasion.storageKey);
    setModalOpen(false);
    if (storageDismissKey) {
      try {
        window.localStorage.setItem(storageDismissKey, "1");
      } catch {
        // Ignore storage failure
      }
    }
  };

  const handleOpenModal = () => {
    setModalOpen(true);
    if (storageModalKey) {
      try {
        window.localStorage.setItem(storageModalKey, "1");
      } catch {
        // Ignore storage failure
      }
    }
  };

  const accentBorderClass =
    occasion.accentTone === "emerald"
      ? "border-emerald-200/90"
      : occasion.accentTone === "amber"
        ? "border-amber-200/90"
        : occasion.accentTone === "indigo"
          ? "border-indigo-200/90"
          : "border-blue-200/90";

  return (
    <>
      <FestiveCanvas animation={occasion.animation} enabled={animationsRunning} />

      {!isNoticeDismissed && (
        <aside
          aria-label="Seasonal greeting notice"
          className={`fixed bottom-[4.5rem] md:bottom-5 left-3 right-3 sm:right-auto sm:left-5 sm:max-w-md z-45 bg-white/95 backdrop-blur-md border ${accentBorderClass} rounded-2xl shadow-lg px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <OccasionCrest occasion={occasion} />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-950 truncate">
                {occasion.noticeTitle}
              </p>
              <p className="hidden sm:block text-xs text-slate-600 truncate">
                {occasion.noticeSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasAnimation && (
              <button
                type="button"
                onClick={() => setEffectsPaused((prev) => !prev)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
                aria-label={
                  effectsPaused
                    ? "Resume seasonal animations"
                    : "Pause seasonal animations"
                }
                title={effectsPaused ? "Resume effects" : "Pause effects"}
              >
                {effectsPaused ? (
                  <Play className="w-3.5 h-3.5" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenModal}
              className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
            >
              Read Note
            </button>

            <button
              type="button"
              onClick={handleDismissNotice}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
              aria-label="Dismiss seasonal notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="festive-modal-title"
          className="fixed inset-0 z-[1050] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Close seasonal greeting"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5 mb-5">
              <OccasionCrest occasion={occasion} />
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                {occasion.modalKicker}
              </p>
            </div>

            <h2
              id="festive-modal-title"
              className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight text-balance mb-3"
            >
              {occasion.modalTitle}
            </h2>

            <p className="font-serif text-slate-700 text-base leading-relaxed mb-5">
              {occasion.modalBody}
            </p>

            <div className="pt-4 border-t border-slate-200/80 mb-6">
              <p className="text-xs font-medium text-slate-500">
                {occasion.highlightLine}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={occasion.ctaHref}
                  onClick={() => setModalOpen(false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  {occasion.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={occasion.secondaryCtaHref}
                  onClick={() => setModalOpen(false)}
                  className="inline-flex items-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {occasion.secondaryCtaLabel}
                </Link>
              </div>

              {hasAnimation && (
                <button
                  type="button"
                  onClick={() => setEffectsPaused((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {effectsPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5" /> Play Effects
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Pause Effects
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
