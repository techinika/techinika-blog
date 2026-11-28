"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Building,
  Clipboard,
  Facebook,
  Linkedin,
  MessageSquare,
  Share2,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { updateExternalLinksClicks } from "@/supabase/crud/UPDATE/opportunity";
import { baseUrl, isCompanyDiscontinued, normalizeHttpUrl } from "@/lib/utils";
import { FeaturedStartup } from "@/types/company";
import { Opportunity } from "@/types/opportunity";
import WhatsAppChannel from "@/components/parts/miscelaneous/WhatsAppChannel";

interface OpportunitySidebarProps {
  opportunity: Opportunity | null;
  company: FeaturedStartup | null;
  oppo: string;
  isExpired: boolean;
}

const sharePlatforms = [
  {
    name: "Copy Link",
    Icon: Clipboard,
    platform: "copy",
    color: "bg-slate-700",
  },
  {
    name: "WhatsApp",
    Icon: MessageSquare,
    platform: "whatsapp",
    color: "bg-emerald-600",
  },
  {
    name: "X (Twitter)",
    Icon: X,
    platform: "x",
    color: "bg-slate-900",
  },
  {
    name: "Facebook",
    Icon: Facebook,
    platform: "facebook",
    color: "bg-blue-600",
  },
  {
    name: "LinkedIn",
    Icon: Linkedin,
    platform: "linkedin",
    color: "bg-blue-700",
  },
];

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  const roundedRating = Math.round(rating * 2) / 2;
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    const isFilled = i <= roundedRating || i - 0.5 === roundedRating;
    stars.push(
      <Star
        key={i}
        className={`w-4 h-4 ${
          isFilled ? "fill-amber-400 text-amber-400" : "text-slate-300"
        }`}
        fill={isFilled ? "currentColor" : "none"}
      />,
    );
  }

  return <div className="flex space-x-0.5">{stars}</div>;
};

const CompanyInfoCard: React.FC<{ company: FeaturedStartup | null }> = ({
  company,
}) => {
  if (!company) return null;
  const logoSrc = company?.image?.url ?? company?.logo_url ?? null;

  const content = (
    <div className="flex items-center space-x-3.5 mb-4">
      {logoSrc && (
        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
          <Image
            src={logoSrc}
            alt={`${company.name} logo`}
            fill
            referrerPolicy="no-referrer"
            sizes="48px"
            className="object-cover"
          />
        </div>
      )}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold text-slate-950 truncate">{company.name}</p>
          {isCompanyDiscontinued(company) && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
              Discontinued
            </span>
          )}
        </div>
        {(company.industry || company.country) && (
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {[company.industry, company.country].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
      <h3 className="text-base font-bold text-slate-950 mb-4 flex items-center gap-2">
        <Building className="w-4 h-4 text-primary" /> About the Organization
      </h3>

      {company.slug ? (
        <Link href={`/companies/${company.slug}`} className="block hover:opacity-90">
          {content}
        </Link>
      ) : (
        content
      )}

      <div className="pt-4 border-t border-slate-100">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Community Rating
        </h4>
        <div className="flex items-center space-x-2">
          <StarRating rating={company?.avg_rating ?? 0} />
          <span className="text-sm font-bold text-slate-900 tabular-nums">
            {Number(company?.avg_rating ?? 0).toFixed(1)}
          </span>
          <span className="text-xs text-slate-500">
            ({company?.reviews_count ?? 0} reviews)
          </span>
        </div>
      </div>
    </div>
  );
};

export const OpportunitySidebar: React.FC<OpportunitySidebarProps> = ({
  opportunity,
  company,
  oppo,
  isExpired,
}) => {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [menuPosition, setMenuPosition] = useState("above");

  const shareContainerRef = useRef<HTMLDivElement | null>(null);
  const shareButtonRef = useRef<HTMLButtonElement | null>(null);

  const isInternalApply = opportunity?.application_link === "apply";
  const safeExternalApply = !isInternalApply
    ? normalizeHttpUrl(opportunity?.application_link)
    : null;
  const canApply = !isExpired && (isInternalApply || Boolean(safeExternalApply));
  const applyHref = isInternalApply
    ? `/opportunities/${oppo}/apply`
    : safeExternalApply;

  useEffect(() => {
    if (showShareMenu && shareButtonRef.current) {
      const rect = shareButtonRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setMenuPosition(spaceBelow < 250 ? "above" : "below");
    }
  }, [showShareMenu]);

  useEffect(() => {
    if (!showShareMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        shareContainerRef.current &&
        !shareContainerRef.current.contains(e.target as Node)
      ) {
        setShowShareMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowShareMenu(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [showShareMenu]);

  const shareUrl = `${baseUrl}/opportunities/${oppo}`;
  const orgName =
    opportunity?.company?.name ?? opportunity?.organization ?? "Techinika";
  const shareText = `Check out this ${opportunity?.type} opportunity: "${opportunity?.title}" at ${orgName}. Link: ${shareUrl}`;
  const encodedShareText = encodeURIComponent(shareText);

  const getShareHref = (platform: string): string | null => {
    switch (platform) {
      case "whatsapp":
        return `https://api.whatsapp.com/send?text=${encodedShareText}`;
      case "x":
        return `https://twitter.com/intent/tweet?text=${encodedShareText}`;
      case "facebook":
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      case "linkedin":
        return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
          `${opportunity?.type} opportunity at ${orgName}: ${shareUrl}`,
        )}`;
      default:
        return null;
    }
  };

  const handleCopyShare = async () => {
    setShowShareMenu(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 2000);
    } catch (err) {
      console.error("Could not copy text: ", err);
    }
  };

  const handleExternalLinkClick = async () => {
    if (!safeExternalApply || isExpired) return;
    await updateExternalLinksClicks(oppo);
  };

  const menuClasses =
    menuPosition === "above"
      ? "bottom-full mb-2 origin-bottom-right"
      : "top-full mt-2 origin-top-right";

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        {canApply && applyHref ? (
          <Link
            href={applyHref}
            target={isInternalApply ? undefined : "_blank"}
            rel={isInternalApply ? undefined : "noopener noreferrer"}
            onClick={isInternalApply ? undefined : handleExternalLinkClick}
            className="w-full py-3 px-5 rounded-xl text-center font-semibold text-sm bg-primary text-white hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <span>Apply Now</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="w-full py-3 px-5 rounded-xl text-center font-semibold text-sm bg-slate-200 text-slate-600 cursor-not-allowed"
          >
            {isExpired ? "Application Closed" : "Application Link Unavailable"}
          </button>
        )}

        <Link
          href="/opportunities"
          className="w-full py-2.5 px-5 rounded-xl text-center font-semibold text-sm text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors block"
        >
          Explore More Opportunities
        </Link>

        <div className="relative z-10" ref={shareContainerRef}>
          <button
            ref={shareButtonRef}
            type="button"
            aria-expanded={showShareMenu}
            onClick={() => setShowShareMenu((prev) => !prev)}
            className="w-full py-2.5 px-5 rounded-xl text-center font-semibold text-sm text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors flex justify-center items-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            <span>{copiedFeedback ? "Link Copied!" : "Share Opportunity"}</span>
          </button>

          {showShareMenu && (
            <div
              className={`absolute right-0 w-52 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden ${menuClasses}`}
              role="menu"
            >
              <div className="p-1.5 space-y-0.5">
                {sharePlatforms.map((platform) => {
                  const externalHref = getShareHref(platform.platform);
                  if (!externalHref) {
                    return (
                      <button
                        key={platform.platform}
                        type="button"
                        onClick={handleCopyShare}
                        className="w-full text-left flex items-center p-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        role="menuitem"
                      >
                        <span
                          className={`p-1.5 mr-2.5 rounded-lg ${platform.color} text-white`}
                        >
                          <platform.Icon className="w-3.5 h-3.5" />
                        </span>
                        {platform.name}
                      </button>
                    );
                  }
                  return (
                    <a
                      key={platform.platform}
                      href={externalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowShareMenu(false)}
                      className="w-full text-left flex items-center p-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      role="menuitem"
                    >
                      <span
                        className={`p-1.5 mr-2.5 rounded-lg ${platform.color} text-white`}
                      >
                        <platform.Icon className="w-3.5 h-3.5" />
                      </span>
                      {platform.name}
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <CompanyInfoCard company={company} />

      <WhatsAppChannel />
    </div>
  );
};
