"use client";

import React, { useState, useEffect } from "react";
import {
  MapPin,
  Briefcase,
  Users,
  Zap,
  Calendar,
  TrendingUp,
  Cpu,
  Layers,
  Link,
} from "lucide-react";
import { SmallArticle } from "@/types/article";
import Image from "next/image";
import { ActivityContent } from "../../parts/companies/CompanyActivity";
import { googleAdsenseId } from "@/lib/utils";
import { CompanyEvent } from "@/types/event";
import { CompanyRole, CompanyTab, FeaturedStartup } from "@/types/company";
import { Opportunity } from "@/types/opportunity";
import { RatingSection } from "../../parts/companies/CompanyRatingSection";
import { Breadcrumb } from "@/components/ui/breadcrumb";

const roleIconMap: Record<CompanyRole, React.ReactNode> = {
  Hiring: <Briefcase className="w-4 h-4 mr-1.5" />,
  "Event Organizer": <Calendar className="w-4 h-4 mr-1.5" />,
  "Startup Company": <TrendingUp className="w-4 h-4 mr-1.5" />,
  Partner: <Users className="w-4 h-4 mr-1.5" />,
  Other: <Layers className="w-4 h-4 mr-1.5" />,
};

const roleColorMap: Record<CompanyRole, string> = {
  Hiring: "bg-yellow-100 text-yellow-800 border-yellow-300",
  "Event Organizer": "bg-blue-100 text-primary border-blue-300",
  "Startup Company": "bg-green-100 text-green-800 border-green-300",
  Partner: "bg-blue-100 text-primary border-blue-300",
  Other: "bg-gray-100 text-gray-700 border-gray-300",
};

const CompanyProfilePage = ({
  company,
  events,
  articles,
  opportunities,
}: {
  company: FeaturedStartup;
  events: CompanyEvent[];
  articles: SmallArticle[];
  opportunities: Opportunity[];
}) => {
  const [activeTab, setActiveTab] = useState<CompanyTab>("events");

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

  const tabs: { id: CompanyTab; label: string; count: number }[] = [
    { id: "events", label: "Events Participated", count: events.length },
    {
      id: "opportunities",
      label: "Opportunities",
      count: opportunities.length,
    },
    { id: "articles", label: "News & Articles", count: articles.length },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <div className="border-b border-gray-200 bg-white text-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Company" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <Image
            src={company.image?.url ?? company.logo_url ?? "/techinika.png"}
            alt={`${company.name} Logo`}
            width={64}
            height={64}
            className="h-16 w-16 object-contain bg-white p-2 rounded-lg mr-6 shrink-0 border-2 border-yellow-400"
          />
          <div>
            <h1 className="text-4xl font-extrabold flex items-center mb-1">
              {company.name}
              {company.is_featured && (
                <Zap className="w-6 h-6 ml-3 fill-yellow-400 text-yellow-400" />
              )}
            </h1>
            <p className="text-gray-500 text-lg flex items-center">
              <Cpu className="w-5 h-5 mr-2" /> {company.industry}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                Company Overview
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                {company.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <p className="text-gray-700 flex items-center">
                  <MapPin className="w-5 h-5 text-primary mr-2" />
                  <span className="font-semibold mr-1">Location:</span>{" "}
                  {company.country}
                </p>
                <a
                  href={company.website ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary flex items-center transition duration-150 cursor-pointer"
                >
                  <Link className="w-5 h-5 mr-2" />
                  <span className="font-semibold mr-1">Website:</span>{" "}
                  {company.website}
                </a>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Ecosystem Roles:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {((company.roles as CompanyRole[]) || []).map(
                    (role: CompanyRole) => (
                      <span
                        key={role}
                        className={`text-sm font-medium px-4 py-1.5 rounded-full border ${roleColorMap[role]} flex items-center shadow-sm`}
                      >
                        {roleIconMap[role]} {role}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8 overflow-x-auto">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                                                whitespace-nowrap py-3 px-1 border-b-2 font-medium text-lg transition duration-200
                                                ${
                                                  activeTab === tab.id
                                                    ? "border-primary text-primary"
                                                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                                }
                                            `}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </nav>
              </div>
              <ActivityContent
                events={events}
                opportunities={opportunities}
                articles={articles}
                activeTab={activeTab}
              />
            </div>
          </div>

          <div className="lg:col-span-1">
            <RatingSection companyId={company.id} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfilePage;
