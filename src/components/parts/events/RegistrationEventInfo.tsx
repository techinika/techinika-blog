import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, MapPin } from "lucide-react";
import { EventInterface } from "@/types/event";
import { formatTime, parseSafeDate, safeFormatDate } from "@/lib/utils";

export default function RegistrationEventInfo({
  event,
}: {
  event: EventInterface | null;
}) {
  const startDate = parseSafeDate(event?.start_date);

  return (
    <div className="bg-slate-950 px-6 py-8 sm:p-8 text-white">
      <div className="flex items-center justify-between gap-4 mb-5">
        <span className="text-blue-300 text-xs font-semibold uppercase tracking-[0.14em]">
          Event Registration
        </span>
        {event?.slug && (
          <Link
            href={`/events/${event.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> Event Details
          </Link>
        )}
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">
        {event?.title ?? ""}
      </h1>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-300 text-xs sm:text-sm">
        <div className="flex items-center gap-1.5">
          <Calendar size={14} className="text-blue-300" />
          <span>{safeFormatDate(startDate)}</span>
        </div>
        {startDate && (
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-blue-300" />
            <span>{formatTime(startDate)}</span>
          </div>
        )}
        {event?.location && (
          <div className="flex items-center gap-1.5">
            <MapPin size={14} className="text-blue-300" />
            <span>{event.location}</span>
          </div>
        )}
      </div>
    </div>
  );
}
