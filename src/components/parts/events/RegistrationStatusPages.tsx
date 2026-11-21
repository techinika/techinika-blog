import React from "react";
import { Clock, User } from "lucide-react";
import { EventInterface } from "@/types/event";
import Link from "next/link";

export function RegistrationClosed({ event }: { event: EventInterface | null }) {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="bg-slate-950 p-8 text-white text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold mb-2">
              Registration Closed
            </h1>
            <p className="text-slate-300 text-sm">{event?.title}</p>
          </div>

          <div className="p-8 sm:p-10 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Clock size={32} />
            </div>

            <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
              This event is no longer accepting registrations. Explore other upcoming technology events on Techinika.
            </p>

            <Link
              href="/events"
              className="inline-flex items-center justify-center bg-primary text-white px-7 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Other Events
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventFull({ event }: { event: EventInterface }) {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="bg-slate-950 p-8 text-white text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold mb-2">
              Event Full
            </h1>
            <p className="text-slate-300 text-sm">{event.title}</p>
          </div>

          <div className="p-8 sm:p-10 text-center">
            <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <User size={32} />
            </div>

            <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
              This event has reached full capacity and registration is now closed.
            </p>

            <Link
              href="/events"
              className="inline-flex items-center justify-center bg-primary text-white px-7 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Other Events
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegistrationStatusPages({
  event,
  eventDetails,
  isEventFull,
}: {
  event: EventInterface | null;
  eventDetails: any;
  isEventFull: boolean;
}) {
  if (eventDetails?.registration_open !== false) {
    return null;
  }

  if (isEventFull && event) {
    return <EventFull event={event} />;
  }

  return <RegistrationClosed event={event} />;
}
