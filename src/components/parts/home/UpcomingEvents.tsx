import { ArrowRight, MapPin, Calendar, Clock } from "lucide-react";
import { EventInterface } from "@/types/event";
import { parseSafeDate } from "@/lib/utils";
import Link from "next/link";

const formatDateForCard = (rawDate?: string | null) => {
  const date = parseSafeDate(rawDate);
  if (!date) return { day: "TBA", month: "DATE" };
  return {
    day: date.getDate(),
    month: date.toLocaleString("en-US", { month: "short" }).toUpperCase(),
  };
};

const EventCard: React.FC<{ event: EventInterface }> = ({ event }) => {
  const { day, month } = formatDateForCard(event.start_date);

  return (
    <Link
      href={`/events/${event?.slug}`}
      className="group flex bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 overflow-hidden"
    >
      <div className="shrink-0 w-20 flex flex-col items-center justify-center bg-slate-950 text-white p-3 group-hover:bg-primary transition-colors">
        <span className="text-xs font-semibold tracking-wider text-blue-300 group-hover:text-blue-100">
          {month}
        </span>
        <span className="text-2xl font-extrabold leading-none mt-1 tabular-nums">
          {day}
        </span>
      </div>

      <div className="p-4 grow min-w-0 flex flex-col justify-center">
        <h3 className="text-[15px] sm:text-base font-bold text-slate-900 line-clamp-2 mb-1.5 group-hover:text-primary transition-colors leading-snug">
          {event.title}
        </h3>
        <div className="flex items-center text-xs sm:text-sm text-slate-500">
          <MapPin className="w-3.5 h-3.5 mr-1.5 text-primary shrink-0" />
          <span className="truncate">{event.location}</span>
        </div>
      </div>

      <div className="flex items-center pr-4 pl-2 shrink-0">
        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
      </div>
    </Link>
  );
};

export default function HomepageEvents({
  events,
}: {
  events: EventInterface[];
}) {
  if (!events || events.length === 0) return null;

  return (
    <section className="bg-slate-50 py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white text-primary rounded-lg border border-slate-200">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Community Calendar
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Upcoming Tech Events
              </h2>
            </div>
          </div>

          <Link
            href="/events"
            className="text-primary font-semibold text-sm inline-flex items-center gap-1.5 hover:text-blue-700 transition-colors shrink-0"
          >
            View all ({events.length})
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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
          <div className="p-8 bg-white rounded-2xl text-center text-slate-500 border border-dashed border-slate-300">
            <Clock className="w-8 h-8 mx-auto mb-3 text-slate-400" />
            <p className="font-medium">
              No upcoming events are scheduled right now. Check back soon!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
