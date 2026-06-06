"use client";

import React, { useEffect, useCallback } from "react";
import { MapPin, Calendar, Users, Zap, Link2 } from "lucide-react";
import {
  AgendaItem,
  EventInterface,
  PartnerType,
  Speaker,
} from "@/types/event";
import { formatDate, formatTime, googleAdsenseId } from "@/lib/utils";
import {
  countExternalLinkClicks,
  updateEventViewsField,
} from "@/supabase/crud/UPDATE/event";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import Script from "next/script";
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
}

const registerLink = (event: EventInterface) =>
  event.external_link === "register"
    ? `/events/${event.slug}/register`
    : (event.external_link ?? "#");

const registerTarget = (event: EventInterface) =>
  event.external_link === "register" ? "_self" : "_blank";

const RegisterButton = ({
  event,
  onClick,
  fullWidth = false,
  icon = true,
}: {
  event: EventInterface;
  onClick?: () => void;
  fullWidth?: boolean;
  icon?: boolean;
}) => (
  <Link
    href={registerLink(event)}
    target={registerTarget(event)}
    onClick={onClick}
    className={`${
      fullWidth ? "w-full" : "inline-flex"
    } mt-6 flex items-center justify-center px-8 py-3 border border-transparent text-base font-bold rounded-xl text-white bg-primary hover:bg-primary transition duration-300 shadow-md`}
  >
    {icon && <Link2 className="w-5 h-5 mr-2" />}
    Register Now
  </Link>
);

const SingleEventPage = ({
  event,
  speakers,
  partners,
  agenda,
  latestArticles,
}: EventPageProps) => {
  useEffect(() => {
    const viewed = sessionStorage.getItem(`event_viewed_${event.id}`);
    if (!viewed) {
      updateEventViewsField(event.id);
      sessionStorage.setItem(`event_viewed_${event.id}`, "1");
    }
  }, [event.id]);

  const handleExternalLinkClick = useCallback(async () => {
    if (event?.external_link) {
      await countExternalLinkClicks(event.id);
    }
  }, [event.id, event.external_link]);

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`}
        strategy="afterInteractive"
        onLoad={() => {
          try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
          } catch (e) {
            console.error("Adsense push failed:", e);
          }
        }}
      />

      <div className="bg-primary text-white pt-16 pb-12 shadow-2xl rounded-b-3xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-start">
            <StatusBadge status={event.status} />
            <span className="text-sm font-medium bg-primary px-3 py-1 rounded-full flex items-center">
              <Users className="w-4 h-4 mr-1" /> {event?.format}
            </span>
          </div>

          <h1 className="text-5xl font-extrabold mt-4 mb-3 leading-tight">
            {event.title}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-8 text-blue-200 mt-4">
            <div className="flex items-center text-lg font-medium">
              <Calendar className="w-6 h-6 mr-3" />
              <span>
                {`${formatDate(new Date(event?.start_date))} ${
                  !event?.end_date
                    ? "at " + formatTime(new Date(event?.start_date))
                    : " - " + formatDate(new Date(event?.end_date))
                }`}
              </span>
            </div>
            <div className="flex items-center text-lg font-medium">
              <MapPin className="w-6 h-6 mr-3" />
              <span>{event.location}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-12">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center mb-6 border-b pb-2">
                About This Event
              </h2>
              <div
                className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none! text-gray-700"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(event?.full_description ?? ""),
                }}
              ></div>
              <RegisterButton event={event} onClick={handleExternalLinkClick} />
            </div>

            <AgendaSection agenda={agenda} speakers={speakers} />
          </div>

          <div className="lg:col-span-1 space-y-8">
            <div className="sticky top-8 space-y-8">
              {event?.organizer && (
                <OrganizerContact organizer={event?.organizer} />
              )}

              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">
                  Event Details
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center text-gray-700">
                    <Calendar className="w-5 h-5 mr-3 text-primary" />
                    <div>
                      <div className="font-semibold">Date & Time</div>
                      <div className="text-sm">
                        In {formatDistanceToNow(new Date(event?.start_date))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <MapPin className="w-5 h-5 mr-3 text-primary" />
                    <div>
                      <div className="font-semibold">Location</div>
                      <div className="text-sm">{event.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <Users className="w-5 h-5 mr-3 text-primary" />
                    <div>
                      <div className="font-semibold">Format</div>
                      <div className="text-sm">{event?.format}</div>
                    </div>
                  </div>
                </div>

                <RegisterButton
                  event={event}
                  onClick={handleExternalLinkClick}
                  fullWidth
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {speakers.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
            Meet the Speakers
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {speakers.map((speaker) => (
              <SpeakerCard key={speaker.id} speaker={speaker} />
            ))}
          </div>
        </div>
      )}

      {event?.faqs && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <FAQSection faqs={event.faqs} />
        </div>
      )}

      {partners && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PartnersSection partners={partners} />
        </div>
      )}

      <LatestArticlesSection latestArticles={latestArticles} limit={3} />
    </div>
  );
};

export default SingleEventPage;
