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
}: Props) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4">
      <h2 className="text-xl font-bold mb-6">Review & Complete</h2>

      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6">
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg border shadow-sm">
              <Ticket className="text-primary" size={20} />
            </div>
            <div>
              <div className="font-bold">
                {isFree && !selectedTicket
                  ? "Free Entry"
                  : `${selectedTicket?.name} Ticket`}
              </div>
              <div className="text-xs text-slate-500">
                {event?.title}
              </div>
            </div>
          </div>

          <div className="text-lg font-black">
            {isFree
              ? "FREE"
              : `${selectedTicket?.price.toLocaleString()} ${
                  selectedTicket?.currency
                }`}
          </div>
        </div>

        {!isFree && selectedTicket && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span>
                {selectedTicket.price.toLocaleString()}{" "}
                {selectedTicket.currency}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Processing Fee</span>
              <span>0 {selectedTicket.currency}</span>
            </div>

            <div className="flex justify-between text-lg font-bold pt-2 text-primary">
              <span>Total to Pay</span>
              <span>
                {selectedTicket.price.toLocaleString()}{" "}
                {selectedTicket.currency}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-4 font-bold text-slate-800">
          <ShieldCheck size={18} className="text-green-600" />
          Registration Information
        </div>

        <div className="grid grid-cols-2 gap-4">
          {formFields.slice(0, 4).map((f: any) => (
            <div key={f.id}>
              <p className="text-[10px] uppercase font-bold text-slate-400">
                {f.label}
              </p>
              <p className="text-sm font-medium">
                {formAnswers[f.id] || "\u2014"}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={handleBack}
          className="text-slate-500 font-bold"
        >
          Back
        </button>

        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="bg-primary text-white px-10 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 transition-all shadow-xl shadow-blue-200"
        >
          {isSubmitting ? (
            <>Processing...</>
          ) : (
            <>
              {eventDetails?.requires_approval
                ? "Submit Application"
                : isFree
                  ? "Complete Registration"
                  : "Complete Order"}
              <ChevronRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
