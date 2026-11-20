"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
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
import { baseUrl } from "@/lib/utils";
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
    color: "bg-gray-700 hover:bg-gray-600",
    iconColor: "text-white",
  },
  {
    name: "WhatsApp",
    Icon: MessageSquare,
    platform: "whatsapp",
    color: "bg-green-500 hover:bg-green-600",
    iconColor: "text-white",
  },
  {
    name: "X (Twitter)",
    Icon: X,
    platform: "x",
    color: "bg-gray-900 hover:bg-black",
    iconColor: "text-white",
  },
  {
    name: "Facebook",
    Icon: Facebook,
    platform: "facebook",
    color: "bg-primary hover:bg-primary",
    iconColor: "text-white",
  },
  {
    name: "LinkedIn",
    Icon: Linkedin,
    platform: "linkedin",
    color: "bg-primary",
    iconColor: "text-white",
  },
];

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  const roundedRating = Math.round(rating * 2) / 2;
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    const isFilled = i <= roundedRating;
    const isHalf = i - 0.5 === roundedRating;

    stars.push(
      <Star
        key={i}
        className={`w-4 h-4 
          ${
            isFilled
              ? "fill-yellow-400 text-yellow-400"
              : isHalf
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
          }`}
        fill={isFilled || isHalf ? "currentColor" : "none"}
      />,
    );
  }

  return <div className="flex space-x-0.5">{stars}</div>;
};

const CompanyInfoCard: React.FC<{ company: FeaturedStartup | null }> = ({
  company,
}) => (
  <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6">
    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
      <Building className="w-5 h-5 mr-2 text-primary" /> About the Company
    </h3>
    <Link
      href={`/companies/${company?.slug}`}
      className="flex items-center space-x-4 mb-4"
    >
      {(company?.image?.url ?? company?.logo_url) && (
        <Image
          src={company?.image?.url ?? company?.logo_url ?? "/techinika.png"}
          alt={`${company?.name} logo`}
          width={48}
          height={48}
          className="w-12 h-12 rounded-lg object-cover bg-primary"
        />
      )}
      <div>
        <p className="font-semibold text-gray-800">{company?.name}</p>
        <p className="text-sm text-gray-500">
          {company?.industry} | {company?.country}
        </p>
      </div>
    </Link>

    <div className="pt-4 border-t border-gray-100">
      <h4 className="text-sm font-medium text-gray-700 mb-1">
        Community Rating
      </h4>
      <div className="flex items-center space-x-2">
        <StarRating rating={company?.avg_rating ?? 0} />
        <span className="text-sm font-bold text-gray-800">
          {company?.avg_rating ?? 0.0}
        </span>
        <span className="text-sm text-gray-500">
          ({company?.reviews_count ?? 0} reviews)
        </span>
      </div>
    </div>
  </div>
);

export const OpportunitySidebar: React.FC<OpportunitySidebarProps> = ({
  opportunity,
  company,
  oppo,
  isExpired,
}) => {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [menuPosition, setMenuPosition] = useState("above");

  const shareButtonRef = useRef<HTMLButtonElement | null>(null);

  const linkToApply = isExpired
    ? "#"
    : opportunity?.application_link === "apply"
      ? `/opportunities/${oppo}/apply`
      : opportunity?.application_link || "#";

  useEffect(() => {
    if (showShareMenu && shareButtonRef.current) {
      const rect = shareButtonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const MIN_SPACE_NEEDED = 250;
      const spaceBelow = viewportHeight - rect.bottom;

      if (spaceBelow < MIN_SPACE_NEEDED) {
        setMenuPosition("above");
      } else {
        setMenuPosition("below");
      }
    }
  }, [showShareMenu]);

  const handleShare = async (platform: string) => {
    setShowShareMenu(false);

    const shareUrl = `${baseUrl}/opportunities/${oppo}`;
    const shareText = `Check out this ${opportunity?.type} opportunity: "${opportunity?.title}" at ${opportunity?.company?.name}. Link: ${shareUrl}`;
    const encodedShareText = encodeURIComponent(shareText);

    if (platform === "copy") {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(shareUrl);
        } else {
          const tempInput = document.createElement("textarea");
          tempInput.value = shareUrl;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }
        setCopiedFeedback(true);
        setTimeout(() => setCopiedFeedback(false), 2000);
      } catch (err) {
        console.error("Could not copy text: ", err);
      }
      return;
    }

    let url = "";
    switch (platform) {
      case "whatsapp":
        url = `https://api.whatsapp.com/send?text=${encodedShareText}`;
        break;
      case "x":
        url = `https://twitter.com/intent/tweet?text=${encodedShareText}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(`${opportunity?.type} opportunity at ${opportunity?.company?.name}: ${shareUrl}`)}`;
        break;
      default:
        return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleExternalLinkClick = async (
    e: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    const link = opportunity?.application_link;
    if (!link || link === "apply" || isExpired) return;

    await updateExternalLinksClicks(oppo);
  };

  const menuClasses =
    menuPosition === "above"
      ? "bottom-full mb-2 origin-bottom-right"
      : "top-full mt-2 origin-top-right";

  return (
    <>
      <div className="flex flex-col space-y-4">
        <Link
          href={linkToApply}
          target={
            isExpired || opportunity?.application_link === "apply"
              ? undefined
              : "_blank"
          }
          rel={
            isExpired || opportunity?.application_link === "apply"
              ? undefined
              : "noopener noreferrer"
          }
          onClick={handleExternalLinkClick}
          className={`w-full py-3 rounded-xl text-center font-bold text-lg transition duration-300 ${
            isExpired || !linkToApply
              ? "bg-gray-400 text-gray-700 cursor-not-allowed"
              : "bg-primary text-white hover:bg-primary shadow-md hover:shadow-lg"
          }`}
        >
          {isExpired ? "Application Closed" : "Apply Now"}
        </Link>

        <Link
          href="/opportunities"
          className="w-full py-3 rounded-xl text-center font-semibold text-primary bg-blue-50 border border-blue-200 hover:bg-blue-100 transition duration-300"
        >
          Explore More Opportunities
        </Link>

        <div className="relative z-10">
          <button
            ref={shareButtonRef}
            onClick={() => setShowShareMenu(!showShareMenu)}
            className="w-full py-3 rounded-xl text-center font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition duration-300 flex justify-center items-center space-x-2"
          >
            <Share2 className="w-4 h-4" />
            <span>{copiedFeedback ? "Link Copied!" : "Share Opportunity"}</span>
          </button>
          {showShareMenu && (
            <div
              className={`absolute w-48 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden transform transition-all duration-300 ${menuClasses}`}
              role="menu"
            >
              <div className="p-1">
                {sharePlatforms.map((platform) => (
                  <button
                    key={platform.platform}
                    onClick={() => handleShare(platform.platform)}
                    className="w-full text-left flex items-center p-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-150"
                    role="menuitem"
                  >
                    <div
                      className={`p-1 mr-2 rounded-full ${platform.color} shadow-sm`}
                    >
                      <platform.Icon
                        className={`w-4 h-4 ${platform.iconColor}`}
                      />
                    </div>
                    {platform.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <CompanyInfoCard company={company} />

      <WhatsAppChannel />
    </>
  );
};
