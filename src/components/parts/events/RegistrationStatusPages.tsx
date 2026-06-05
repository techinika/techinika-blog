import React from "react";
import { Clock, User } from "lucide-react";
import { EventInterface } from "@/types/event";
import Link from "next/link";

interface Props {
  event: EventInterface | null;
  eventDetails: any;
  isEventFull: boolean;
}

export function RegistrationClosed({ event }: { event: EventInterface | null }) {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-slate-800 p-8 text-white text-center">
            <h1 className="text-3xl font-black mb-2">
              Registration Closed
            </h1>
            <p className="text-slate-300">{event?.title}</p>
          </div>

          <div className="p-10 text-center">
            <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock size={40} />
            </div>

            <p className="text-slate-600 max-w-md mx-auto mb-8">
              This event is not accepting registrations at the moment.
              Please check back later or explore other upcoming events.
            </p>

            <Link href="/events">
              <button className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primary/80 transition-all">
                Browse Other Events
              </button>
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
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-slate-800 p-8 text-white text-center">
            <h1 className="text-3xl font-black mb-2">Event Full</h1>
            <p className="text-slate-300">{event.title}</p>
          </div>

          <div className="p-10 text-center">
            <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <User size={40} />
            </div>

            <p className="text-slate-600 max-w-md mx-auto mb-8">
              This event has reached its maximum capacity.
              <br />
              Registration is now closed.
            </p>

            <Link href="/events">
              <button className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primary/80 transition-all">
                Browse Other Events
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegistrationStatusPages({
  event,
  eventDetails,
  isEventFull,
}: Props) {
  if (!eventDetails?.registration_open === false) {
    // Not closed — caller should handle this
    return null;
  }

  if (isEventFull) {
    return <EventFull event={event!} />;
  }

  return <RegistrationClosed event={event} />;
}
