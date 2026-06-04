import React from "react";
import { CheckCircle2, ChevronRight } from "lucide-react";

interface Props {
  isFree: boolean;
  eventTickets: any[];
  selectedTicket: any;
  onSelectTicket: (ticket: any) => void;
  onNext: () => void;
}

export default function RegistrationTicketStep({
  isFree,
  eventTickets,
  selectedTicket,
  onSelectTicket,
  onNext,
}: Props) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold">
          {isFree && eventTickets.length === 0
            ? "Free Event"
            : "Select your ticket"}
        </h2>
        <p className="text-slate-500">
          {isFree && eventTickets.length === 0
            ? "No ticket selection is required for this event."
            : "Choose the experience that fits you best."}
        </p>
      </div>

      {isFree || eventTickets.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <CheckCircle2 size={24} />
            </div>
          </div>
          <p className="font-bold text-green-700">
            This is a free event
          </p>
          <p className="text-sm text-green-600 mt-1">
            You can proceed directly to registration.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {eventTickets.map((ticket) => (
            <button
              key={ticket.id}
              onClick={() => onSelectTicket(ticket)}
              className={`relative p-6 rounded-2xl border-2 text-left transition-all ${
                selectedTicket?.id === ticket.id
                  ? "border-primary bg-blue-50/50 shadow-md ring-4 ring-blue-500/10"
                  : "border-slate-100 bg-white hover:border-slate-300"
              }`}
            >
              <h3 className="font-bold text-lg">{ticket.name}</h3>
              <p className="text-xs text-slate-500 mb-4">
                {ticket.description}
              </p>
              <div className="text-2xl font-black text-primary">
                {ticket.price.toLocaleString()}{" "}
                <span className="text-xs">{ticket.currency}</span>
              </div>
              {selectedTicket?.id === ticket.id && (
                <div className="absolute top-4 right-4 text-primary">
                  <CheckCircle2 size={24} />
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex justify-end mt-8">
        <button
          disabled={
            !isFree && eventTickets.length > 0 && !selectedTicket
          }
          onClick={onNext}
          className="bg-primary text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/80 disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
        >
          Continue <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
