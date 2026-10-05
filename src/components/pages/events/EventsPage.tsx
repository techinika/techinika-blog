"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Calendar, Clock, X } from "lucide-react";
import Script from "next/script";
import { EventInterface, EventTypeFilter } from "@/types/event";
import Loading from "@/app/loading";
import { googleAdsenseId } from "@/lib/utils";
import { fetchAllEvents, fetchUpcomingEvents } from "@/supabase/crud/GET/event";
import { FilterSidebar } from "@/components/parts/events/EventsSidebarFilter";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { EventListItem } from "@/components/parts/events/EventsListItem";
import { Breadcrumb } from "@/components/ui/breadcrumb";

interface EventsPageProps {
  initialEvents?: EventInterface[];
  initialLatestArticles?: any[];
  showPastInitially?: boolean;
}

const jsonSchema = {
  "@context": "[https://schema.org](https://schema.org)",
  "@type": "ItemList",
  name: "Techinika Events",
  description: "A list of upcoming technology conferences and events.",
};

const EventsPage: React.FC<EventsPageProps> = ({
  initialEvents = [],
  initialLatestArticles = [],
  showPastInitially = true,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<EventTypeFilter>("All");
  const [showPast, setShowPast] = useState(showPastInitially);
  const [events, setEvents] = useState<EventInterface[]>(initialEvents);
  const [loading, setLoading] = useState(!initialEvents.length);
  const [page, setPage] = useState(1);
  const [latestArticles, setLatestArticles] = useState<any[]>(initialLatestArticles);
  const [pastEventsLoaded, setPastEventsLoaded] = useState(showPastInitially);
  const [loadingPast, setLoadingPast] = useState(false);

  const primaryColorClass = "text-primary";

  useEffect(() => {
    if (initialEvents.length > 0) return;
    
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const data = await fetchUpcomingEvents();
        const latest = await getLatestArticles();
        setLatestArticles(latest ?? []);
        setEvents(data);
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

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

  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error("Adsense push failed:", e);
    }
  }, []);

  const handleShowPastChange = (show: boolean) => {
    if (show && !pastEventsLoaded) {
      loadPastEvents().then(() => setShowPast(show));
    } else {
      setShowPast(show);
    }
  };

  const filteredEvents = useMemo(() => {
    let list = events;

    if (selectedType !== "All") {
      list = list.filter((event) => event.format === selectedType);
    }

    if (!showPast) {
      list = list.filter((event) => event.status !== "Past");
    }

    if (searchTerm.trim()) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      list = list.filter(
        (event) =>
          event.title.toLowerCase().includes(lowerSearchTerm) ||
          event.seo_description.toLowerCase().includes(lowerSearchTerm) ||
          event.full_description.toLowerCase().includes(lowerSearchTerm),
      );
    }

    list.sort((a, b) => {
      const aIsPast = a.status === "Past";
      const bIsPast = b.status === "Past";

      if (aIsPast && !bIsPast) return 1;
      if (!aIsPast && bIsPast) return -1;

      return Date.parse(a.created_at) - Date.parse(b.created_at);
    });

    return list;
  }, [searchTerm, selectedType, showPast, events]);

  React.useEffect(() => setPage(1), [searchTerm, selectedType, showPast]);

  const upcomingFiltered = filteredEvents.filter((e) => e.status !== "Past");
  const pastFiltered = filteredEvents.filter((e) => e.status === "Past");

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`}
        strategy="afterInteractive"
        crossOrigin="anonymous"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonSchema) }}
      />
      <header className="border-b border-gray-200 bg-white text-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Events" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 leading-tight">
            Global Tech Event Hub
          </h1>
          <p className="text-gray-500 text-lg">
            Discover the next major tech events happening worldwide.
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
          <div className="lg:col-span-3">
            <div className="sticky top-20">
            <FilterSidebar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              showPast={showPast}
              setShowPast={setShowPast}
              onShowPastChange={handleShowPastChange}
            />
            </div>
          </div>

          <div className="lg:col-span-9 space-y-10">
            {(searchTerm || selectedType !== "All" || !showPast) && (
              <div className="bg-blue-50 p-4 rounded-xl text-sm text-primary font-medium flex flex-wrap items-center space-x-3 space-y-2">
                <span className="shrink-0">Active Filters:</span>
                {searchTerm && (
                  <span className="bg-blue-200 px-3 py-1 rounded-full flex items-center shadow-sm">
                    Search: {`"${searchTerm}"`}{" "}
                    <X
                      className="w-3 h-3 ml-2 cursor-pointer hover:text-primary transition"
                      onClick={() => setSearchTerm("")}
                    />
                  </span>
                )}
                {selectedType !== "All" && (
                  <span className="bg-blue-200 px-3 py-1 rounded-full flex items-center shadow-sm">
                    Type: {selectedType}{" "}
                    <X
                      className="w-3 h-3 ml-2 cursor-pointer hover:text-primary transition"
                      onClick={() => setSelectedType("All")}
                    />
                  </span>
                )}
                {!showPast && (
                  <span className="bg-blue-200 px-3 py-1 rounded-full flex items-center shadow-sm">
                    Hiding Past Events{" "}
                    <X
                      className="w-3 h-3 ml-2 cursor-pointer hover:text-primary transition"
                      onClick={() => setShowPast(true)}
                    />
                  </span>
                )}
              </div>
            )}

            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2 flex items-center">
                <Clock className={`w-5 h-5 mr-3 ${primaryColorClass}`} />{" "}
                Filtered Upcoming Events ({upcomingFiltered.length})
              </h2>
              {upcomingFiltered.length > 0 ? (
                <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                  {upcomingFiltered
                    .toSorted(
                      (a, b) =>
                        Date.parse(a.start_date) - Date.parse(b.start_date),
                    )
                    .slice((page - 1) * 8, page * 8)
                    .map((event) => (
                      <EventListItem key={event.id} event={event} />
                    ))}
                </div>
                {Math.ceil(upcomingFiltered.length / 8) > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-1.5 flex-wrap">
                    {page > 1 && (
                      <button onClick={() => setPage(page - 1)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Previous</button>
                    )}
                    {Array.from({ length: Math.ceil(upcomingFiltered.length / 8) }, (_, i) => i + 1).map((p) => (
                      <button key={p} onClick={() => setPage(p)} aria-current={p === page ? "page" : undefined} className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${p === page ? "border-primary bg-primary text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>{p}</button>
                    ))}
                    {page < Math.ceil(upcomingFiltered.length / 8) && (
                      <button onClick={() => setPage(page + 1)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Next</button>
                    )}
                  </div>
                )}
                </>
              ) : (
                <p className="text-lg text-gray-500 p-6 bg-white rounded-xl shadow">
                  No upcoming events match your current filters.
                </p>
              )}
            </div>

            {showPast && pastFiltered.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2 flex items-center">
                  <Calendar className={`w-5 h-5 mr-3 ${primaryColorClass}`} />{" "}
                  Filtered Past Events ({pastFiltered.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                  {pastFiltered
                    .toSorted(
                      (a, b) =>
                        Date.parse(b.start_date) - Date.parse(a.start_date),
                    )
                    .map((event) => (
                      <EventListItem key={event.id} event={event} />
                    ))}
                </div>
              </div>
            )}

            {upcomingFiltered.length === 0 && pastFiltered.length === 0 && (
              <div className="bg-yellow-100 p-6 rounded-xl text-center shadow-lg border border-yellow-200">
                <p className="text-xl font-semibold text-yellow-800">
                  No Events Found
                </p>
                <p className="text-yellow-700 mt-2">
                  Try clearing some filters or widening your search term.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <LatestArticlesSection latestArticles={latestArticles} limit={3} />
    </div>
  );
};

export default EventsPage;
