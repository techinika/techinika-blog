import React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Handshake,
  Heart,
  Megaphone,
  MessageSquareQuote,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { AuthorCard } from "@/types/users";

const CORE_VALUES = [
  {
    index: "01",
    title: "Accuracy",
    description:
      "Verified reporting grounded in firsthand interviews and ecosystem data.",
  },
  {
    index: "02",
    title: "Inclusivity",
    description:
      "Bilingual storytelling across English and Kinyarwanda for wider access.",
  },
  {
    index: "03",
    title: "Community",
    description:
      "Connecting engineers, founders, students, and policy voices across Rwanda.",
  },
  {
    index: "04",
    title: "Integrity",
    description:
      "Clear separation between independent editorial journalism and sponsored work.",
  },
  {
    index: "05",
    title: "Impact-Focused",
    description:
      "Highlighting practical solutions addressing real regional opportunities.",
  },
  {
    index: "06",
    title: "Creativity",
    description:
      "Modern formats—from deep-dives and explainers to trivia and forums.",
  },
];

const EDITORIAL_PILLARS = [
  {
    index: "01",
    title: "Our Mission",
    body: "To report, preserve, and promote Rwanda’s technology journey while empowering individuals, businesses, and communities to share stories that inspire innovation and digital growth.",
  },
  {
    index: "02",
    title: "Our Vision",
    body: "To serve as Rwanda’s most trusted and dynamic tech publishing platform—expanding visibility, awareness, and meaningful collaboration across the entire technology ecosystem.",
  },
  {
    index: "03",
    title: "Our Core Activity",
    body: "Telling stories is our heartbeat. We document the evolution of technology in Rwanda through in-depth features, founder interviews, and daily ecosystem reporting—published freely for our readers.",
  },
];

export default function AboutPage({ authors }: { authors: AuthorCard[] }) {
  const safeAuthors = Array.isArray(authors) ? authors : [];

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      {/* Editorial Hero */}
      <header className="bg-slate-950 text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-4">
              <BookOpen className="w-3.5 h-3.5" />
              About Techinika · Kigali, Rwanda
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-balance mb-5">
              Documenting and Promoting Rwanda&apos;s Tech Journey
            </h1>
            <p className="text-slate-300 text-base sm:text-xl leading-relaxed max-w-2xl mb-8">
              Techinika is an independent media platform dedicated to elevating
              Rwanda&apos;s technology ecosystem through thoughtful storytelling,
              ecosystem discovery, and community awareness.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                Pitch a Story or Partner
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="https://agaseke.me/techinika"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-200 hover:text-white text-sm font-semibold transition-colors"
              >
                Support Our Journalism
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Institutional Facts Strip */}
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-slate-800/80">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Founded
              </dt>
              <dd className="text-lg sm:text-xl font-bold text-white mt-1 tabular-nums">
                2020 in Rwanda
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Languages
              </dt>
              <dd className="text-lg sm:text-xl font-bold text-white mt-1">
                English &amp; Kinyarwanda
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Editorial Access
              </dt>
              <dd className="text-lg sm:text-xl font-bold text-white mt-1">
                Free for Readers
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Coverage Scope
              </dt>
              <dd className="text-lg sm:text-xl font-bold text-white mt-1">
                News, Events &amp; Careers
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16 space-y-16 sm:space-y-20">
        {/* Who We Are — Editorial Split */}
        <section
          id="who-we-are"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
              Who We Are
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight text-balance mb-6">
              Journalism built for an emerging tech ecosystem
            </h2>
            <blockquote className="pt-6 border-t border-slate-200 font-serif italic text-xl sm:text-2xl text-slate-800 leading-relaxed">
              &ldquo;Every breakthrough in Rwanda&apos;s tech scene deserves to
              be recorded clearly, discovered easily, and preserved for the
              builders who come next.&rdquo;
            </blockquote>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-200/80">
            {EDITORIAL_PILLARS.map((pillar) => (
              <div key={pillar.index} className="p-6 sm:p-7">
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                    {pillar.index}
                  </span>
                  <h3 className="text-lg font-bold text-slate-950">
                    {pillar.title}
                  </h3>
                </div>
                <p className="text-slate-600 text-[15px] leading-relaxed max-w-2xl">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Values — Clean Typographic Ledger */}
        <section className="border-y border-slate-200/80 py-12">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
              Editorial Standards
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Principles That Guide Every Story
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {CORE_VALUES.map((val) => (
              <div key={val.title} className="space-y-1.5">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                    {val.index}
                  </span>
                  <h3 className="text-base font-bold text-slate-950">
                    {val.title}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* What We Do For You */}
        <section>
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
              Ecosystem Services
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mb-2">
              What We Can Do For You
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Supporting founders, community organizers, and technology brands
              with clear editorial visibility.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <MessageSquareQuote className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Complimentary
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-950 mb-2">
                Telling Your Story
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                Our core mission is documenting the journey of innovators,
                startups, and engineers at no cost to you.
              </p>
              <Link
                href="/contact"
                className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Submit a story tip <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </article>

            <article className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-primary flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Complimentary
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-950 mb-2">
                Jobs &amp; Tech Events
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                Sharing your open engineering roles, grants, fellowships, or
                event registrations is completely free on Techinika.
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-4 text-sm font-semibold">
                <Link
                  href="/events"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  Events <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/opportunities"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  Opportunities <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>

            <article className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Partner Packages
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-950 mb-2">
                Sponsored &amp; Brand Campaigns
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                Reach our tech-savvy readership through tailored banner ads and
                clearly labeled sponsored storytelling with transparent upfront
                quotations.
              </p>
              <Link
                href="https://pricing.techinika.com"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                View media pricing <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </article>
          </div>
        </section>

        {/* Search Preferences Utility */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-primary flex items-center justify-center shrink-0">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
                Reader Tip
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-slate-950 mb-1">
                Prefer Techinika in Your Search Results
              </h2>
              <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                Add <span className="font-semibold text-slate-800">techinika.com</span>{" "}
                to your Google Search preferences to see our coverage earlier
                when searching for Rwandan technology news.
              </p>
            </div>
          </div>

          <Link
            href="https://www.google.com/preferences/source?q=techinika.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-950 hover:bg-primary text-white text-sm font-semibold transition-colors shrink-0 whitespace-nowrap"
          >
            Set Search Preference
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </section>

        {/* Editorial Team */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
                The Newsroom
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Our Editorial Team
              </h2>
            </div>
            <p className="text-sm text-slate-500">
              {safeAuthors.length}{" "}
              {safeAuthors.length === 1 ? "active contributor" : "active authors"}
            </p>
          </div>

          {safeAuthors.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
              {safeAuthors.map((member) => {
                const avatar = member?.image?.url || member?.image_url || "";
                return (
                  <Link
                    href={`/author/${encodeURIComponent(member?.username || "")}`}
                    key={member?.username || member?.name}
                    className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all overflow-hidden flex flex-col"
                  >
                    <div className="relative w-full aspect-square bg-slate-100 overflow-hidden">
                      {avatar ? (
                        <Image
                          src={avatar}
                          alt={member?.name || "Techinika author"}
                          fill
                          referrerPolicy="no-referrer"
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                          <Users className="w-12 h-12" strokeWidth={1.5} />
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex flex-col grow">
                      <h3 className="font-bold text-slate-950 group-hover:text-primary transition-colors text-base leading-snug">
                        {member?.name}
                      </h3>
                      {member?.title && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {member.title}
                        </p>
                      )}
                      <span className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        View articles <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-slate-500 text-sm">
              Editorial team profiles will appear here shortly.
            </div>
          )}
        </section>

        {/* Support Mission CTA */}
        <section className="bg-slate-950 text-white rounded-2xl p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300 mb-2">
                Keep Techinika Independent
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
                Support Our Mission
              </h2>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
                We keep our core journalism free for everyone. Sustaining
                independent tech reporting requires resources—if you value our
                impact on Rwanda&apos;s tech ecosystem, consider supporting our
                work or partnering with us.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                href="https://agaseke.me/techinika"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white text-slate-950 px-6 py-3.5 rounded-xl font-semibold text-sm hover:bg-blue-50 transition-colors"
              >
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                Support us on Agaseke
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 border border-slate-700 hover:border-slate-500 text-white px-6 py-3.5 rounded-xl font-semibold text-sm hover:bg-slate-900 transition-colors"
              >
                <Handshake className="w-4 h-4 text-blue-300" />
                Partner for In-Kind Exchange
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
