import React, { useState } from "react";
import {
  CheckCircle2,
  QrCode,
  Clock,
  ShieldCheck,
  Zap,
  User,
  RefreshCw,
  Printer,
} from "lucide-react";
import Link from "next/link";

interface Props {
  registrationResult: any;
  submitError: string | null;
  formAnswers: Record<string, any>;
  isFree: boolean;
  selectedTicket: any;
}

export default function RegistrationSuccessStep({
  registrationResult,
  submitError,
  formAnswers,
  isFree,
  selectedTicket,
}: Props) {
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

  const checkPaymentStatus = async () => {
    if (!registrationResult?.id) return;
    setCheckingPayment(true);
    setPaymentStatus(null);

    try {
      const response = await fetch("/api/events/check-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: registrationResult.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to check payment");
      }

      if (data.status === "paid" || data.status === "confirmed") {
        setPaymentStatus("confirmed");
      } else {
        setPaymentStatus(data.status || "pending");
      }
    } catch {
      setPaymentStatus("error");
    } finally {
      setCheckingPayment(false);
    }
  };

  const currentStatus =
    paymentStatus === "confirmed"
      ? "confirmed"
      : registrationResult?.status || "confirmed";

  return (
    <div>
      <div className="text-center py-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={32} />
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mb-2">
          {currentStatus === "pending_approval"
            ? "Application Submitted"
            : currentStatus === "pending_payment"
              ? "Order Created"
              : "Registration Confirmed"}
        </h2>

        <p className="text-sm text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
          {currentStatus === "pending_approval" &&
            "Your registration is under review. You will receive an email once a decision is made."}
          {currentStatus === "pending_payment" &&
            "Your registration is saved. Payment instructions have been sent to your email. If you don't see it, check spam or contact support@techinika.com."}
          {currentStatus === "confirmed" &&
            "Your registration is confirmed! Check-in details have been sent to your email."}
        </p>

        {submitError && (
          <div className="max-w-md mx-auto mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
            {submitError}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm mx-auto shadow-xs text-left">
          <div className="flex justify-between items-start gap-3 pb-4 border-b border-slate-100">
            <div className="min-w-0">
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">
                Registration ID
              </p>
              <p className="font-mono text-xs font-bold text-slate-900 mt-0.5 truncate">
                {registrationResult.id}
              </p>
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-primary shrink-0">
              {currentStatus.replace("_", " ")}
            </span>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl my-5 flex items-center justify-center border border-slate-100">
            <div className="relative">
              <QrCode
                size={132}
                className={
                  currentStatus !== "confirmed"
                    ? "opacity-15 grayscale"
                    : "text-slate-900"
                }
              />

              {currentStatus !== "confirmed" && (
                <div className="absolute inset-0 flex items-center justify-center flex-col gap-1">
                  <Clock size={28} className="text-amber-600" />
                  <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                    Action Pending
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Attendee</span>
              <span className="font-semibold text-slate-900 truncate">
                {formAnswers["full_name"] || "Guest"}
              </span>
            </div>

            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Ticket</span>
              <span className="font-semibold text-slate-900">
                {isFree ? "Free Entry" : selectedTicket?.name || "Standard"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-3 justify-center flex-wrap">
          {currentStatus === "confirmed" && (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-6 py-3 bg-slate-100 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors inline-flex items-center gap-2"
            >
              <Printer size={16} />
              Print Confirmation
            </button>
          )}

          {currentStatus === "pending_payment" && (
            <button
              type="button"
              onClick={checkPaymentStatus}
              disabled={checkingPayment}
              className="px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold text-sm hover:bg-amber-700 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={checkingPayment ? "animate-spin" : ""}
              />
              {checkingPayment ? "Checking..." : "Check Payment Status"}
            </button>
          )}

          {paymentStatus === "confirmed" && (
            <p className="w-full text-emerald-700 font-semibold text-sm">
              Payment verified! Your registration is now confirmed.
            </p>
          )}

          {paymentStatus &&
            paymentStatus !== "confirmed" &&
            paymentStatus !== "error" && (
              <p className="w-full text-amber-700 font-medium text-sm">
                Payment is still {paymentStatus}. If you&apos;ve already paid, please wait a moment and check again.
              </p>
            )}

          {paymentStatus === "error" && (
            <p className="w-full text-red-600 font-medium text-sm">
              Could not check payment status right now. Please try again or contact support@techinika.com.
            </p>
          )}

          <Link
            href="/events"
            className="px-6 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
          >
            Back to Events
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 pt-6 mt-4 border-t border-slate-100 text-slate-500 text-xs uppercase font-semibold tracking-wider">
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={15} /> Secure Registration
        </div>
        <div className="flex items-center gap-1.5">
          <Zap size={15} /> Instant Confirmation
        </div>
        <div className="flex items-center gap-1.5">
          <User size={15} /> Support Available
        </div>
      </div>
    </div>
  );
}
