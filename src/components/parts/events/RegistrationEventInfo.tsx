import React from "react";
import { Calendar, Clock, MapPin, Zap } from "lucide-react";
import { EventInterface } from "@/types/event";
import { formatTime } from "@/lib/utils";

export default function RegistrationEventInfo({
  event,
}: {
  event: EventInterface | null;
}) {
  return (
    <div className="bg-primary p-8 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
        <Zap size={200} />
      </div>
      <div className="relative z-10">
        <span className="px-3 py-1 bg-primary/30 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest border border-white">
          Official Event
        </span>
        <h1 className="text-3xl font-black mt-4 mb-2">
          {event?.title ?? ""}
        </h1>
        <div className="flex flex-wrap gap-4 text-blue-100 text-sm">
          <div className="flex items-center gap-1">
                  <Calendar size={14} />{" "}
                  {event?.start_date ? new Date(event.start_date).toLocaleDateString() : ""}
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={14} /> {event?.start_date ? formatTime(new Date(event.start_date)) : ""}
                </div>
          <div className="flex items-center gap-1">
            <MapPin size={14} /> {event?.location}
          </div>
        </div>
      </div>
    </div>
  );
}
