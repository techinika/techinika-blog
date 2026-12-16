"use client";

import React, { useEffect, useCallback } from "react";
import { MapPin, Calendar, Users, ArrowUpRight, ArrowLeft, Ticket } from "lucide-react";
import {
  AgendaItem,
  EventInterface,
  PartnerType,
  Speaker,
} from "@/types/event";
import {
  formatTime,
  normalizeHttpUrl,
  parseSafeDate,
  safeFormatDate,
} from "@/lib/utils";
import { resolveEventStatus } from "@/lib/event-status";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { OrganizerContact } from "@/components/parts/events/EventOrganizerCard";
import { PartnersSection } from "@/components/parts/events/EventPartnerSection";
import { FAQSection } from "@/components/parts/events/EventFAQ";
import { SpeakerCard } from "@/components/parts/events/EventSpeakerCard";
import { StatusBadge } from "@/components/ui/status-badge";
import { sanitizeHtml } from "@/lib/sanitize";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { AgendaSection } from "@/components/parts/events/EventAgendaSection";

interface EventPageProps {
  event: EventInterface;
  speakers: Speaker[];
  partners: PartnerType[];
  agenda: AgendaItem[];
  latestArticles: any[];
  tickets?: any[];
}

function resolveRegistrationAction(event: EventInterface): {
  href: string | null;
  isExternal: boolean;
} {
  if (event.status === "Past") return { href: null, isExternal: false };
  if (event.external_link === "register") {
    return { href: `/events/${event.slug}/register`, isExternal: false };
  }
  const safeExternal = normalizeHttpUrl(event.external_link);
  if (safeExternal) {
    return { href: safeExternal, isExternal: true };
  }
  return { href: null, isExternal: false };
}

function formatAdmissionLabel(tickets: any[]): string | null {
  if (!Array.isArray(tickets) || tickets.length === 0) return null;
  const prices = tickets.map((t) => Number(t.price) || 0).filter((p) => p >= 0);
  if (prices.length === 0) return null;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const currency = tickets[0]?.currency || "RWF";
  if (max === 0) return "Free admission";
  if (min === 0) return `Free – ${max.toLocaleString()} ${currency}`;
  if (min === max) return `${min.toLocaleString()} ${currency}`;
  return `From ${min.toLocaleString()} ${currency}`;
}

const RegisterButton = ({
  event,
  onClick,
  fullWidth = false,
}: {
  event: EventInterface;
  onClick?: () => void;
  fullWidth?: boolean;
}) => {
  const { href, isExternal } = resolveRegistrationAction(event);
  const layoutClass = fullWidth ? "flex w-full" : "inline-flex";

  if (!href) {
    return (
      <div
        className={`${layoutClass} mt-6 items-center justify-center px-6 py-3 rounded-xl bg-slate-100 text-slate-600 text-sm font-semibold text-center`}
      >
        {event.status === "Past"
          ? "This event has ended"
          : "Registration details available from the organizer"}
      </div>
    );
  }

  return (
    <Link
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onClick={isExternal ? onClick : undefined}
      className={`${layoutClass} mt-6 items-center justify-center gap-2 whitespace-nowrap px-7 py-3 rounded-xl text-sm font-semibold text-white bg-primary hover:bg-blue-700 transition-colors shadow-xs`}
    >
      <span>Register Now</span>
      <ArrowUpRight className="w-4 h-4 shrink-0" />
    </Link>
  );
};

const SingleEventPage = ({
  event,
  speakers,
  partners,
  agenda,
  latestArticles,
  tickets = [],
}: EventPageProps) => {
  useEffect(() => {
    try {
      const key = `event_viewed_${event.id}`;
      const viewed = window.sessionStorage.getItem(key);
      if (!viewed) {
        fetch("/api/events/views", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId: event.id }),
        }).catch(() => {});
        window.sessionStorage.setItem(key, "1");
      }
    } catch {
      // Ignore storage errors in privacy-restricted contexts
    }
  }, [event.id]);

  const handleExternalLinkClick = useCallback(() => {
    if (event?.external_link && event.external_link !== "register") {
      fetch("/api/events/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id }),
      }).catch(() => {});
    }
  }, [event.id, event.external_link]);

  const startDate = parseSafeDate(event?.start_date);
  const endDate = parseSafeDate(event?.end_date);
  const admissionLabel = formatAdmissionLabel(tickets);
  const liveStatus = resolveEventStatus(
    event?.start_date,
    event?.end_date,
    event?.status,
  );
  const eventWithLiveStatus =
    liveStatus === event.status ? event : { ...event, status: liveStatus };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Events
          </Link>

          <div className="flex flex-wrap items-center gap-4 mb-4">
            <StatusBadge status={liveStatus} />
            <span className="text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
              <Users className="w-3.5 h-3.5" /> {event?.format}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] max-w-4xl">
            {event.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-slate-300 mt-6 text-sm sm:text-base">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-300 shrink-0" />
              <span>
                {startDate
                  ? `${safeFormatDate(startDate)}${
                      !endDate
                        ? ` at ${formatTime(startDate)}`
                        : ` – ${safeFormatDate(endDate)}`
                    }`
                  : "Date TBA"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-300 shrink-0" />
              <span>{event.location || "Location TBA"}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-10">
            <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
              <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight mb-5">
                About This Event
              </h2>
              <div
                className="prose prose-slate sm:prose-base lg:prose-lg max-w-none text-slate-700 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(event?.full_description ?? ""),
                }}
              />
              <RegisterButton
                event={eventWithLiveStatus}
                onClick={handleExternalLinkClick}
              />
            </section>

            <AgendaSection agenda={agenda} speakers={speakers} />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-8 space-y-6">
            {event?.organizer && (
              <OrganizerContact organizer={event.organizer} />
            )}

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <h3 className="text-lg font-bold text-slate-950 mb-4">
                Event Details
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 text-slate-700">
                  <Calendar className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-900">Timing</div>
                    <div className="text-slate-600">
                      {startDate
                        ? formatDistanceToNow(startDate, { addSuffix: true })
                        : "Date TBA"}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-slate-700">
                  <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-900">Location</div>
                    <div className="text-slate-600">{event.location || "TBA"}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-slate-700">
                  <Users className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-900">Format</div>
                    <div className="text-slate-600">{event?.format}</div>
                  </div>
                </div>
                {admissionLabel && (
                  <div className="flex items-start gap-3 text-slate-700">
                    <Ticket className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <div>
                      <div className="font-semibold text-slate-900">Tickets</div>
                      <div className="text-slate-600 tabular-nums">
                        {admissionLabel}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <RegisterButton
                event={eventWithLiveStatus}
                onClick={handleExternalLinkClick}
                fullWidth
              />
            </div>
          </aside>
        </div>

        {speakers.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mb-6">
              Speakers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {speakers.map((speaker) => (
                <SpeakerCard key={speaker.id} speaker={speaker} />
              ))}
            </div>
          </section>
        )}

        {Array.isArray(event?.faqs) && event.faqs.length > 0 && (
          <FAQSection faqs={event.faqs} />
        )}

        {Array.isArray(partners) && partners.length > 0 && (
          <PartnersSection partners={partners} />
        )}

        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </main>
    </div>
  );
};

export default SingleEventPage;
