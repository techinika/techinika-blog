"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, MapPin, Calendar, Clock, Loader2 } from "lucide-react";
import { EventInterface } from "@/types/event";
import Link from "next/link";
import { fetchUpcomingEvents } from "@/supabase/crud/GET/event";

const formatDateForCard = (date: Date) => ({
  day: date.getDate(),
  month: date.toLocaleString("en-US", { month: "short" }).toUpperCase(),
});

const EventCard: React.FC<{ event: EventInterface }> = ({ event }) => {
  const { day, month } = formatDateForCard(new Date(event.start_date));

  return (
    <div className="flex bg-white rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition duration-300 transform hover:-translate-y-1 overflow-hidden">
      <div className="shrink-0 w-20 flex flex-col items-center justify-center bg-primary text-white p-2">
        <span className="text-sm font-medium">{month}</span>
        <span className="text-3xl font-extrabold leading-none">{day}</span>
      </div>

      <div className="p-4 grow">
        <h3 className="text-base font-semibold text-gray-800 line-clamp-2 mb-1">
          {event.title}
        </h3>
        <div className="flex items-center text-sm text-gray-500">
          <MapPin className="w-4 h-4 mr-1 text-primary" />
          <span>{event.location}</span>
        </div>
      </div>

      <Link href={`/events/${event?.slug}`} className="flex items-center p-4">
        <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary transition" />
      </Link>
    </div>
  );
};

export default function HomepageEvents() {
  const [events, setEvents] = useState<EventInterface[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await fetchUpcomingEvents();
        setEvents(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center mt-8 text-primary">
        <Loader2 className="animate-spin w-5 h-5 mr-2" />
        <p className="text-sm text-gray-500">Loading events...</p>
      </div>
    );

  return (
    <div className="bg-gray-50 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto p-4">
        <div className="flex justify-between items-end mb-10 border-b pb-4 border-blue-100">
          <h2 className="text-3xl font-extrabold text-gray-900 flex items-center">
            <Calendar className="w-7 h-7 mr-3 text-primary" />
            Next Events on the Schedule
          </h2>

          <Link
            href="/events"
            className="text-primary font-semibold transition duration-150 flex items-center group"
          >
            View All
            <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition duration-200" />
          </Link>
        </div>

        {events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events
              .toSorted(
                (a, b) => Date.parse(a.start_date) - Date.parse(b.start_date),
              )
              .slice(0, 6)
              .map((event) => (
                <EventCard key={event?.id} event={event} />
              ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-xl text-center text-gray-500 border border-dashed border-gray-300">
            <Clock className="w-8 h-8 mx-auto mb-3 text-gray-400" />
            <p className="font-medium">
              No upcoming events are scheduled right now. Check back soon!
            </p>
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/events"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-lg text-white bg-primary focus:outline-none focus:ring-4 focus:ring-primary focus:ring-opacity-50 transition duration-300"
          >
            See All Upcoming ({events.length} Events)
          </Link>
        </div>
      </div>
    </div>
  );
}
