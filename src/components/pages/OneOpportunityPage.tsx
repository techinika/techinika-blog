"use client";

import Loading from "@/app/loading";
import { googleAdsenseId } from "@/lib/utils";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { updateOpportunityViewsField } from "@/supabase/crud/UPDATE/opportunity";
import { FeaturedStartup } from "@/types/company";
import { Opportunity } from "@/types/opportunity";
import {
  Briefcase,
  Building,
  Clipboard,
  Clock,
  Facebook,
  Linkedin,
  MapPin,
  MessageCircle,
  MessageSquare,
  Share2,
  Star,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import LatestArticlesSection from "../parts/LatestArticlesSection";
import { getLatestArticles } from "@/supabase/crud/GET/article";

interface OpportunityPageProps {
  oppo: string;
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

const OpportunityDetailPage = ({ oppo }: OpportunityPageProps) => {
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [company, setCompany] = useState<FeaturedStartup | null>(null);
  const [loading, setLoading] = useState(true);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [menuPosition, setMenuPosition] = useState("above");
  const [latestArticles, setLatestArticles] = useState<any[]>([]);

  const shareButtonRef = useRef<HTMLButtonElement | null>(null);
  const daysLeft = Math.ceil(
    (new Date(opportunity?.expires_at ?? new Date()).getTime() - Date.now()) /
      86400000,
  );
  const isExpired = daysLeft < 0;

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

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getOneOpportunity(oppo);
        const latest = await getLatestArticles();
        setLatestArticles(latest ?? []);

        setOpportunity(data);
        setCompany(data?.company ?? null);
        if (data) {
          await updateOpportunityViewsField(data.slug, data.views);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [oppo]);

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

  const OpportunityDetails = () => (
    <div className="space-y-4 text-gray-600">
      <div className="flex items-center space-x-2">
        <Briefcase className="w-5 h-5 text-primary" />
        <span className="font-medium">{opportunity?.type}</span>
      </div>
      <div className="flex items-center space-x-2">
        <MapPin className="w-5 h-5 text-primary" />
        <span>{opportunity?.location}</span>
      </div>
      {opportunity?.salary && (
        <div className="flex items-center space-x-2">
          <Zap className="w-5 h-5 text-primary" />
          <span>{opportunity?.salary}</span>
        </div>
      )}
      <div className="flex items-center space-x-2">
        <Clock
          className={`w-5 h-5 ${isExpired ? "text-red-500" : "text-green-500"}`}
        />
        <span
          className={`font-semibold ${
            isExpired ? "text-red-500" : "text-green-600"
          }`}
        >
          {isExpired ? "Expired" : `Expires in ${daysLeft} days`}
        </span>
      </div>
    </div>
  );

  const CompanyInfoCard = () => (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 mb-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
        <Building className="w-5 h-5 mr-2 text-primary" /> About the Company
      </h3>
      <Link
        href={`/companies/${company?.slug}`}
        className="flex items-center space-x-4 mb-4"
      >
        {company?.logo_url && (
          <img
            src={company?.logo_url}
            alt={`${company?.name} logo`}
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

  const handleShare = (platform: string) => {
    setShowShareMenu(false);

    let url = `${process.env.NEXT_PUBLIC_BASE_URL}/opportunities/${oppo}`;

    const shareText = `Check out this ${opportunity?.type} opportunity: "${opportunity?.title}" at ${opportunity?.company?.name}. Link: ${url}`;
    const encodedShareText = encodeURIComponent(shareText);

    if (platform === "copy") {
      const tempInput = document.createElement("textarea");
      tempInput.value = shareText;
      document.body.appendChild(tempInput);
      tempInput.select();

      try {
        document.execCommand("copy");
        setCopiedFeedback(true);
        setTimeout(() => setCopiedFeedback(false), 2000);
      } catch (err) {
        console.error("Could not copy text: ", err);
      } finally {
        document.body.removeChild(tempInput);
      }
      return;
    }
    switch (platform) {
      case "whatsapp":
        url = `https://api.whatsapp.com/send?text=${encodedShareText}`;
        break;
      case "x":
        url = `https://twitter.com/intent/tweet?text=${encodedShareText}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/feed/?shareActive=true&text=${opportunity?.type} opportunity at ${opportunity?.company?.name}: ${url}`;
        break;
      default:
        return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (loading) return <Loading />;

  const menuClasses =
    menuPosition === "above"
      ? "bottom-full mb-2 origin-bottom-right"
      : "top-full mt-2 origin-top-right";

  const linkToApply = isExpired
    ? "#"
    : opportunity?.application_link === "apply"
      ? `/opportunities/${oppo}/apply`
      : opportunity?.application_link || "#";

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
              {opportunity?.title ?? ""}
            </h1>
            <p className="text-lg text-gray-600 mb-6">
              {opportunity?.description ?? ""}
            </p>
            <OpportunityDetails />
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b pb-2">
              Full Opportunity Description
            </h2>
            <div
              className="prose max-w-none text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{
                __html: opportunity?.full_description ?? "",
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-8 space-y-6">
            <div className="flex flex-col space-y-4">
              <Link
                href={linkToApply}
                target={
                  isExpired || opportunity?.application_link === "apply"
                    ? ""
                    : "_blank"
                }
                className={`w-full py-3 rounded-xl text-center font-bold text-lg transition duration-300 
                  ${
                    isExpired || !linkToApply
                      ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                      : "bg-primary text-white hover:bg-primary shadow-md hover:shadow-lg"
                  }`}
              >
                {isExpired ? "Application Closed" : "Apply Now"}
              </Link>

              <Link
                href="/opportunities"
                onClick={() => console.log("Explore More clicked")}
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
                  <span>Share Opportunity</span>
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

            <CompanyInfoCard />

            <div className="bg-green-50 p-6 rounded-xl border border-green-200 shadow-md">
              <h4 className="font-bold text-green-800 flex items-center space-x-2 mb-2">
                <MessageCircle className="w-5 h-5" /> Stay Updated!
              </h4>
              <p className="text-sm text-green-700 mb-4">
                Follow our official WhatsApp Channel for instant alerts on new
                grants, tenders, and job postings.
              </p>
              <Link
                href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-block py-2 rounded-lg text-center font-bold text-white bg-green-600 hover:bg-green-700 transition duration-300"
              >
                Follow WhatsApp Channel
              </Link>
            </div>
          </div>
        </div>
      </div>
      <LatestArticlesSection latestArticles={latestArticles} />
    </div>
  );
};

export default OpportunityDetailPage;
