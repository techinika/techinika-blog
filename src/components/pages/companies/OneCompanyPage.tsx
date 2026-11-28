"use client";

import React, { useState } from "react";
import {
  MapPin,
  Briefcase,
  Users,
  Zap,
  Calendar,
  TrendingUp,
  Cpu,
  Layers,
  ExternalLink,
  ArrowLeft,
  Archive,
  CheckCircle2,
} from "lucide-react";
import { SmallArticle } from "@/types/article";
import Image from "next/image";
import Link from "next/link";
import { ActivityContent } from "../../parts/companies/CompanyActivity";
import { CompanyEvent } from "@/types/event";
import { CompanyRole, CompanyTab, FeaturedStartup } from "@/types/company";
import { Opportunity } from "@/types/opportunity";
import { RatingSection } from "../../parts/companies/CompanyRatingSection";
import { isCompanyDiscontinued, normalizeHttpUrl } from "@/lib/utils";

const roleIconMap: Record<CompanyRole, React.ReactNode> = {
  Hiring: <Briefcase className="w-3.5 h-3.5" />,
  "Event Organizer": <Calendar className="w-3.5 h-3.5" />,
  "Startup Company": <TrendingUp className="w-3.5 h-3.5" />,
  Partner: <Users className="w-3.5 h-3.5" />,
  Other: <Layers className="w-3.5 h-3.5" />,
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
  const defaultTab: CompanyTab =
    events.length > 0
      ? "events"
      : opportunities.length > 0
        ? "opportunities"
        : articles.length > 0
          ? "articles"
          : "events";

  const [activeTab, setActiveTab] = useState<CompanyTab>(defaultTab);

  const tabs: { id: CompanyTab; label: string; count: number }[] = [
    { id: "events", label: "Events", count: events.length },
    {
      id: "opportunities",
      label: "Opportunities",
      count: opportunities.length,
    },
    { id: "articles", label: "News & Articles", count: articles.length },
  ];

  const logoSrc = company.image?.url || company.logo_url || "/techinika.png";
  const websiteHref = normalizeHttpUrl(company.website);
  const discontinued = isCompanyDiscontinued(company);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/companies"
            className="inline-flex items-center gap-2 text-blue-300 hover:text-white mb-6 transition-colors group text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <ArrowLeft
              size={14}
              className="group-hover:-translate-x-1 transition-transform"
            />
            All Companies
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white p-2.5 flex items-center justify-center shrink-0 overflow-hidden shadow-md">
              <Image
                src={logoSrc}
                alt={`${company.name} Logo`}
                width={80}
                height={80}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                  {company.name}
                </h1>
                {discontinued ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-200 border border-rose-400/30">
                    <Archive className="w-3.5 h-3.5" />
                    Discontinued
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-200 border border-emerald-400/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active
                  </span>
                )}
                {company.is_featured && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    Featured
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
                {company.industry && (
                  <span className="inline-flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-blue-400" />
                    {company.industry}
                  </span>
                )}
                {company.country && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {company.country}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-8">
            {discontinued && (
              <aside
                role="note"
                aria-label="Discontinued company notice"
                className="rounded-2xl border border-rose-200 bg-rose-50/90 p-5 sm:p-6 shadow-xs"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Archive className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-rose-800 mb-1">
                      Discontinued Company
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {company.name} is marked as discontinued and is no longer actively operating. Techinika preserves this profile as part of Rwanda&apos;s tech ecosystem record.
                    </p>
                  </div>
                </div>
              </aside>
            )}
            <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-xs border border-slate-200/80">
              <h2 className="text-xl font-bold text-slate-950 mb-3">
                Company Overview
              </h2>
              <p className="text-slate-700 leading-relaxed mb-6">
                {company.description ||
                  (discontinued
                    ? `${company.name} was a member of the tech ecosystem in ${company.country || "Rwanda"}.`
                    : `${company.name} is an active member of the tech ecosystem in ${company.country || "Rwanda"}.`)}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                {company.country && (
                  <div className="flex items-center text-slate-700">
                    <MapPin className="w-4 h-4 text-primary mr-2 shrink-0" />
                    <span className="font-semibold mr-1">Location:</span>
                    <span>{company.country}</span>
                  </div>
                )}
                {websiteHref && (
                  <a
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline break-all"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>{company.website}</span>
                  </a>
                )}
              </div>

              {((company.roles as CompanyRole[]) || []).length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Ecosystem Roles
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {((company.roles as CompanyRole[]) || []).map(
                      (role: CompanyRole) => (
                        <span
                          key={role}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200/70"
                        >
                          {roleIconMap[role]}
                          {role}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              )}
            </section>

            <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-xs border border-slate-200/80">
              <div className="border-b border-slate-200">
                <nav
                  aria-label="Company activity tabs"
                  className="-mb-px flex gap-6 overflow-x-auto"
                >
                  {tabs.map((tab) => (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`whitespace-nowrap pb-3.5 px-1 border-b-2 font-semibold text-sm sm:text-base transition-colors ${
                        activeTab === tab.id
                          ? "border-primary text-primary"
                          : "border-transparent text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {tab.label}{" "}
                      <span className="text-xs tabular-nums opacity-75">
                        ({tab.count})
                      </span>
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
            </section>
          </div>

          <aside className="lg:col-span-1">
            <RatingSection companyId={company.id} />
          </aside>
        </div>
      </main>
    </div>
  );
};

export default CompanyProfilePage;
