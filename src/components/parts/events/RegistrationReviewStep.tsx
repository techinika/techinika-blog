import React from "react";
import { Ticket, ShieldCheck, ChevronRight } from "lucide-react";

interface Props {
  isFree: boolean;
  selectedTicket: any;
  event: any;
  formFields: any[];
  formAnswers: Record<string, any>;
  handleBack: () => void;
  handleSubmit: () => void;
  isSubmitting: boolean;
  eventDetails: any;
  submitError?: string | null;
}

export default function RegistrationReviewStep({
  isFree,
  selectedTicket,
  event,
  formFields,
  formAnswers,
  handleBack,
  handleSubmit,
  isSubmitting,
  eventDetails,
  submitError,
}: Props) {
  const ticketPrice = Number(selectedTicket?.price) || 0;
  const currency = selectedTicket?.currency || "RWF";
  const ticketLabel = selectedTicket?.name || (isFree ? "Free Entry" : "Standard Ticket");
  const isPaidTicket = ticketPrice > 0;

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-950 mb-6">
        Review &amp; Complete
      </h2>

      {submitError && (
        <div
          className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
          role="alert"
        >
          {submitError}
        </div>
      )}

      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 mb-6">
        <div className="flex justify-between items-center pb-4 border-b border-slate-200 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-white rounded-xl border border-slate-200">
              <Ticket className="text-primary" size={18} />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-950 truncate">
                {ticketLabel}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {event?.title}
              </div>
            </div>
          </div>

          <div className="text-lg font-extrabold text-slate-950 shrink-0 tabular-nums">
            {!isPaidTicket
              ? "FREE"
              : `${ticketPrice.toLocaleString()} ${currency}`}
          </div>
        </div>

        {isPaidTicket && (
          <div className="space-y-2 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Ticket Subtotal</span>
              <span className="tabular-nums">
                {ticketPrice.toLocaleString()} {currency}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Platform Fee</span>
              <span className="tabular-nums">0 {currency}</span>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 text-primary">
              <span>Total to Pay</span>
              <span className="tabular-nums">
                {ticketPrice.toLocaleString()} {currency}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-4 font-bold text-slate-900 text-sm">
          <ShieldCheck size={17} className="text-emerald-600" />
          Attendee Information
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {formFields.map((f: any) => {
            const rawVal = formAnswers[f.id];
            const displayVal =
              typeof rawVal === "boolean"
                ? rawVal
                  ? "Yes"
                  : "No"
                : rawVal || "\u2014";
            return (
              <div key={f.id}>
                <p className="text-xs uppercase font-semibold tracking-wider text-slate-500">
                  {f.label}
                </p>
                <p className="text-sm font-medium text-slate-900 mt-0.5 break-words">
                  {displayVal}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={handleBack}
          className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-950 transition-colors"
        >
          Back
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="bg-primary text-white px-8 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? (
            <>Processing...</>
          ) : (
            <>
              {eventDetails?.requires_approval
                ? "Submit Application"
                : !isPaidTicket
                  ? "Complete Registration"
                  : "Continue to Payment"}
              <ChevronRight size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
