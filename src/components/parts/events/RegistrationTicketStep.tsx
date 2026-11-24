import React from "react";
import { AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";

interface Props {
  isFree: boolean;
  requiresTickets: boolean;
  eventTickets: any[];
  selectedTicket: any;
  onSelectTicket: (ticket: any) => void;
  onNext: () => void;
}

export default function RegistrationTicketStep({
  isFree,
  requiresTickets,
  eventTickets,
  selectedTicket,
  onSelectTicket,
  onNext,
}: Props) {
  const hasTickets = eventTickets.length > 0;
  const blockedPaidWithoutTickets = !isFree && !hasTickets;
  const mustPickTicket = hasTickets && !selectedTicket;

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-950">
          {!hasTickets && isFree ? "Free Admission" : "Select Your Ticket"}
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          {!hasTickets && isFree
            ? "No ticket tier selection is required for this event."
            : blockedPaidWithoutTickets
              ? "Ticket tiers for this event are currently unavailable."
              : "Choose the ticket option that fits you best."}
        </p>
      </div>

      {blockedPaidWithoutTickets ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-amber-700 mx-auto mb-2" />
          <p className="font-bold text-amber-950">No Active Tickets Available</p>
          <p className="text-sm text-amber-800 mt-1">
            Ticket sales have not opened yet or all tiers are currently inactive.
          </p>
        </div>
      ) : !hasTickets && !requiresTickets ? (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 text-center">
          <div className="flex justify-center mb-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 size={22} />
            </div>
          </div>
          <p className="font-bold text-emerald-800">Free Event Entry</p>
          <p className="text-sm text-emerald-700 mt-1">
            Proceed directly to complete your registration details.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {eventTickets.map((ticket) => {
            const isSelected = selectedTicket?.id === ticket.id;
            const price = Number(ticket.price) || 0;
            const isSoldOut = Boolean(ticket.is_sold_out);

            return (
              <button
                key={ticket.id}
                type="button"
                disabled={isSoldOut}
                onClick={() => onSelectTicket(ticket)}
                className={`relative p-5 rounded-2xl border text-left transition-all ${
                  isSoldOut
                    ? "border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed"
                    : isSelected
                      ? "border-primary bg-blue-50/40 ring-2 ring-primary/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-base text-slate-950">
                    {ticket.name}
                  </h3>
                  {isSelected && !isSoldOut && (
                    <CheckCircle2
                      size={18}
                      className="text-primary shrink-0"
                    />
                  )}
                </div>
                {ticket.description && (
                  <p className="text-xs text-slate-600 mt-1.5 mb-4 line-clamp-2">
                    {ticket.description}
                  </p>
                )}
                <div className="flex items-baseline justify-between gap-2 mt-3">
                  <span className="text-xl font-extrabold text-primary tabular-nums">
                    {price === 0
                      ? "FREE"
                      : `${price.toLocaleString()} ${ticket.currency || "RWF"}`}
                  </span>
                  {isSoldOut ? (
                    <span className="text-xs font-semibold text-red-600">
                      Sold out
                    </span>
                  ) : typeof ticket.remaining === "number" ? (
                    <span className="text-xs text-slate-500 tabular-nums">
                      {ticket.remaining} left
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-end pt-4">
        <button
          type="button"
          disabled={blockedPaidWithoutTickets || mustPickTicket}
          onClick={onNext}
          className="bg-primary text-white px-7 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Continue <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
