"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { Calendar, Clock, Sparkles, Ticket, X } from "lucide-react";
import { EventInterface, EventTypeFilter } from "@/types/event";
import Loading from "@/app/loading";
import { fetchAllEvents, fetchUpcomingEvents } from "@/supabase/crud/GET/event";
import { FilterSidebar } from "@/components/parts/events/EventsSidebarFilter";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { EventListItem } from "@/components/parts/events/EventsListItem";
import { serializeJsonLd } from "@/lib/utils";

interface EventsPageProps {
  initialEvents?: EventInterface[];
  initialLatestArticles?: any[];
  showPastInitially?: boolean;
}

const jsonSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Techinika Events",
  description: "A list of upcoming technology conferences and events.",
};

const EventsPage: React.FC<EventsPageProps> = ({
  initialEvents,
  initialLatestArticles = [],
  showPastInitially = true,
}) => {
  const hasInitialData = initialEvents !== undefined;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<EventTypeFilter>("All");
  const [showPast, setShowPast] = useState(showPastInitially);
  const [events, setEvents] = useState<EventInterface[]>(initialEvents ?? []);
  const [loading, setLoading] = useState(!hasInitialData);
  const [latestArticles, setLatestArticles] = useState<any[]>(initialLatestArticles);
  const [pastEventsLoaded, setPastEventsLoaded] = useState(showPastInitially);
  const [loadingPast, setLoadingPast] = useState(false);

  useEffect(() => {
    if (hasInitialData) return;

    const fetchEvents = async () => {
      setLoading(true);
      try {
        const [data, latest] = await Promise.all([
          fetchUpcomingEvents(),
          getLatestArticles(),
        ]);
        setLatestArticles(latest ?? []);
        setEvents(data ?? []);
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [hasInitialData]);

  const loadPastEvents = useCallback(async () => {
    if (pastEventsLoaded) return;
    setLoadingPast(true);
    try {
      const allEvents = await fetchAllEvents();
      setEvents(allEvents);
      setPastEventsLoaded(true);
    } catch {
      setPastEventsLoaded(true);
    } finally {
      setLoadingPast(false);
    }
  }, [pastEventsLoaded]);

  const handleShowPastChange = (show: boolean) => {
    if (show && !pastEventsLoaded) {
      loadPastEvents().then(() => setShowPast(show));
    } else {
      setShowPast(show);
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedType("All");
  };

  const filteredEvents = useMemo(() => {
    let list = [...events];

    if (selectedType !== "All") {
      list = list.filter((event) => event.format === selectedType);
    }

    if (!showPast) {
      list = list.filter((event) => event.status !== "Past");
    }

    const lowerSearchTerm = searchTerm.trim().toLowerCase();
    if (lowerSearchTerm) {
      list = list.filter((event) => {
        const title = (event.title ?? "").toLowerCase();
        const seo = (event.seo_description ?? "").toLowerCase();
        const full = (event.full_description ?? "").toLowerCase();
        const loc = (event.location ?? "").toLowerCase();
        return (
          title.includes(lowerSearchTerm) ||
          seo.includes(lowerSearchTerm) ||
          full.includes(lowerSearchTerm) ||
          loc.includes(lowerSearchTerm)
        );
      });
    }

    list.sort((a, b) => {
      const aIsPast = a.status === "Past";
      const bIsPast = b.status === "Past";

      if (aIsPast && !bIsPast) return 1;
      if (!aIsPast && bIsPast) return -1;

      const timeA = Date.parse(a.start_date || a.created_at) || 0;
      const timeB = Date.parse(b.start_date || b.created_at) || 0;
      return aIsPast ? timeB - timeA : timeA - timeB;
    });

    return list;
  }, [searchTerm, selectedType, showPast, events]);

  const upcomingFiltered = filteredEvents.filter((e) => e.status !== "Past");
  const pastFiltered = filteredEvents.filter((e) => e.status === "Past");
  const hasFilters = Boolean(searchTerm.trim() || selectedType !== "All");

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonSchema) }}
      />

      <header className="bg-slate-950 text-white py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
              <Sparkles size={14} /> Ecosystem Calendar
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
              Global Tech Event Hub
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Discover conferences, summits, workshops, and meetups shaping
              Rwanda and Africa&apos;s technology ecosystem.
            </p>
          </div>

          <Link
            href="/events/my-tickets"
            className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
          >
            <Ticket className="w-4 h-4 text-blue-300" />
            My Saved Tickets
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3">
            <FilterSidebar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              showPast={showPast}
              setShowPast={setShowPast}
              onShowPastChange={handleShowPastChange}
              loadingPast={loadingPast}
            />
          </aside>

          <div className="lg:col-span-9 space-y-10">
            {hasFilters && (
              <div className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex flex-wrap items-center gap-3 text-slate-600">
                  <span className="font-semibold text-slate-900">Active filters:</span>
                  {searchTerm.trim() && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <span>Search: &ldquo;{searchTerm.trim()}&rdquo;</span>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {selectedType !== "All" && (
                    <button
                      type="button"
                      onClick={() => setSelectedType("All")}
                      className="inline-flex items-center gap-1.5 text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <span>Type: {selectedType}</span>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            <section>
              <div className="flex items-center gap-2.5 mb-6">
                <Clock className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                  Upcoming Events ({upcomingFiltered.length})
                </h2>
              </div>

              {upcomingFiltered.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcomingFiltered.map((event) => (
                    <EventListItem key={event.id} event={event} />
                  ))}
                </div>
              ) : (
                <div className="bg-white p-10 rounded-2xl border border-slate-200/80 text-center">
                  <p className="text-lg font-bold text-slate-900 mb-1">
                    No upcoming events match your filters
                  </p>
                  <p className="text-sm text-slate-600 mb-5">
                    Try adjusting your search keywords, event type, or toggle past events.
                  </p>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}
            </section>

            {showPast && (
              <section>
                <div className="flex items-center gap-2.5 mb-6">
                  <Calendar className="w-5 h-5 text-slate-500" />
                  <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                    Past Events ({pastFiltered.length})
                  </h2>
                </div>
                {loadingPast ? (
                  <div className="bg-white p-8 rounded-2xl border border-slate-200/80 text-center text-sm text-slate-500">
                    Loading past events...
                  </div>
                ) : pastFiltered.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {pastFiltered.map((event) => (
                      <EventListItem key={event.id} event={event} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white p-8 rounded-2xl border border-slate-200/80 text-center text-sm text-slate-500">
                    No past events match your current filters.
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </main>
    </div>
  );
};

export default EventsPage;
