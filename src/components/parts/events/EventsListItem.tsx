import { ArrowUpRight, Calendar, MapPin, Users } from "lucide-react";
import { EventInterface } from "@/types/event";
import Link from "next/link";
import { safeFormatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";

export const EventListItem: React.FC<{ event: EventInterface }> = ({
  event,
}) => {
  const isPast = event.status === "Past";
  const summary = (event.seo_description ?? "").trim();

  return (
    <article
      className={`group relative p-6 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
        isPast
          ? "bg-slate-50/80 border-slate-200/80"
          : "bg-white border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <StatusBadge status={event.status} />
          <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-primary" />
            {event.format}
          </span>
        </div>

        <h3
          className={`text-lg font-bold leading-snug mb-2 group-hover:text-primary transition-colors ${
            isPast ? "text-slate-700" : "text-slate-950"
          }`}
        >
          <Link
            href={`/events/${event.slug}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {event.title}
          </Link>
        </h3>

        {summary && (
          <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">
            {summary}
          </p>
        )}
      </div>

      <div className="pt-4 border-t border-slate-100 space-y-2">
        <div className="flex items-center text-xs text-slate-600 font-medium">
          <Calendar className="w-3.5 h-3.5 mr-2 text-primary shrink-0" />
          <span>{safeFormatDate(event.start_date)}</span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-600 font-medium">
          <div className="flex items-center min-w-0">
            <MapPin className="w-3.5 h-3.5 mr-2 text-primary shrink-0" />
            <span className="truncate">{event.location || "TBA"}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-primary font-semibold shrink-0 group-hover:underline">
            Details <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};
