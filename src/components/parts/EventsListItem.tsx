import { formatDistanceToNow } from "date-fns";
import { Calendar, MapPin, Users } from "lucide-react";
import { StatusBadge } from "../ui/status-badge";
import { EventInterface } from "@/types/event";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export const EventListItem: React.FC<{ event: EventInterface }> = ({
  event,
}) => {
  const isPast = event.status === "Past";
  const primaryColor = "text-primary";

  return (
    <div
      className={`p-5 rounded-xl transition duration-300 transform border ${
        isPast
          ? "bg-gray-50 border-gray-200"
          : "bg-white hover:shadow-lg border-blue-100"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <StatusBadge status={event.status} />
        <span
          className={`text-sm ${primaryColor} font-medium flex items-center`}
        >
          <Users className="w-4 h-4 mr-1" />
          {event.format}
        </span>
      </div>

      <h3
        className={`text-xl font-bold ${
          isPast ? "text-gray-500" : "text-gray-900"
        } mb-2`}
      >
        {event.title}
      </h3>
      <p
        className={`text-sm ${
          isPast ? "text-gray-400" : "text-gray-500"
        } mb-4 line-clamp-2`}
      >
        {event.seo_description.slice(0, 150)}
      </p>

      <div className="space-y-2 text-sm">
        <div className="flex items-center text-gray-600">
          <Calendar className={`w-4 h-4 mr-2 ${primaryColor}`} />
          <span>Starts on {formatDate(new Date(event.start_date))}</span>
        </div>
        <div className="flex items-center text-gray-600">
          <MapPin className={`w-4 h-4 mr-2 ${primaryColor}`} />
          <span>{event.location}</span>
        </div>
      </div>

      <Link href={`/events/${event?.slug}`}>
        <button
          className={`mt-4 w-full py-2 ${
            !isPast ? "bg-primary text-white" : "bg-gray-400 text-primary"
          } font-semibold rounded-lg transition duration-200 cursor-pointer shadow-md`}
        >
          Learn More
        </button>
      </Link>
    </div>
  );
};
