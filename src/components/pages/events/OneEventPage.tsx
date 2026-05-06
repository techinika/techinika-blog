"use client";

import React, { useEffect, useState } from "react";
import { MapPin, Calendar, Users, Zap, Link2 } from "lucide-react";
import {
  AgendaItem,
  EventInterface,
  PartnerType,
  Speaker,
} from "@/types/event";
import { formatDate, formatTime, googleAdsenseId } from "@/lib/utils";
import Loading from "@/app/loading";
import {
  getEventBySlug,
  getEventCompanies,
  getEventSchedule,
  getEventSpeakers,
} from "@/supabase/crud/GET/event";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import {
  countExternalLinkClicks,
  updateEventViewsField,
} from "@/supabase/crud/UPDATE/event";
import { OrganizerContact } from "@/components/parts/events/EventOrganizerCard";
import { PartnersSection } from "@/components/parts/events/EventPartnerSection";
import { FAQSection } from "@/components/parts/events/EventFAQ";
import { SpeakerCard } from "@/components/parts/events/EventSpeakerCard";
import { StatusBadge } from "@/components/ui/status-badge";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { AgendaSection } from "@/components/parts/events/EventAgendaSection";

interface EventPageProps {
  eventSlug: string;
}

const SingleEventPage = ({ eventSlug }: EventPageProps) => {
  const [event, setEvent] = useState<EventInterface>();
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [loading, setLoading] = useState(true);
  const [partners, setPartners] = useState<PartnerType[]>([]);
  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [latestArticles, setLatestArticles] = useState<any[]>([]);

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
      try {
        setLoading(true);

        const data = await getEventBySlug(eventSlug);
        const speak = await getEventSpeakers(data?.id);
        const speakers = speak?.map((s) => s.speaker);
        const part = await getEventCompanies(data?.id);
        const ag = await getEventSchedule(data?.id);
        const latest = await getLatestArticles();
        setLatestArticles(latest ?? []);
        if (data) {
          await updateEventViewsField(data.slug, data.views);
        }
        setEvent(data);
        setSpeakers(speakers ?? []);
        setPartners(part);
        setAgenda(ag);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [eventSlug]);

  const handleExternalLinkClick = async () => {
    if (event?.external_link) {
      await countExternalLinkClicks(event.slug, event.external_link_clicks);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {event && (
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
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-12">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center mb-6 border-b pb-2">
                <Zap className="w-6 h-6 mr-3 text-primary" /> About This Event
              </h2>
              <div
                className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none! text-gray-700"
                dangerouslySetInnerHTML={{
                  __html: event?.full_description ?? "",
                }}
              ></div>
              <Link
                href={
                  event?.external_link === "register"
                    ? `/events/${event.slug}/register`
                    : (event?.external_link ?? "#")
                }
                target={
                  event?.external_link === "register" ? "_self" : "_blank"
                }
                onClick={handleExternalLinkClick}
                className="mt-6 inline-flex items-center px-8 py-3 border border-transparent text-base font-bold rounded-xl text-white bg-primary hover:bg-primary transition duration-300 shadow-md"
              >
                Register Now
              </Link>
            </div>

            <AgendaSection agenda={agenda} speakers={speakers} />
          </div>

          <div className="lg:col-span-1 space-y-8">
            <div className="sticky top-8 space-y-8">
              {event?.organizer && (
                <OrganizerContact organizer={event?.organizer} />
              )}

              {event && (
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

                  <Link
                    href={
                      event?.external_link === "register"
                        ? `/events/${event.slug}/register`
                        : (event?.external_link ?? "#")
                    }
                    target={
                      event?.external_link === "register" ? "_self" : "_blank"
                    }
                    onClick={handleExternalLinkClick}
                    className="w-full mt-6 flex items-center justify-center px-4 py-3 border border-transparent text-base font-bold rounded-xl text-white bg-primary hover:bg-primary transition duration-300 shadow-xl"
                  >
                    <Link2 className="w-5 h-5 mr-2" /> Registration
                  </Link>
                </div>
              )}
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
