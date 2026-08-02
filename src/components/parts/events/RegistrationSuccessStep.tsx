import React, { useState } from "react";
import {
  CheckCircle2,
  QrCode,
  Clock,
  ShieldCheck,
  Zap,
  User,
  RefreshCw,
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
        registrationResult.status = "confirmed";
      } else {
        setPaymentStatus(data.status || "pending");
      }
    } catch {
      setPaymentStatus("error");
    } finally {
      setCheckingPayment(false);
    }
  };
  return (
    <>
      <div className="text-center py-12 animate-in zoom-in-95 duration-500">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} />
        </div>

        <h2 className="text-3xl font-black mb-2">
          {registrationResult.status === "pending_approval"
            ? "Application Submitted!"
            : registrationResult.status === "pending_payment"
              ? "Order Created!"
              : "Registration Confirmed!"}
        </h2>

        <p className="text-slate-500 mb-8 max-w-sm mx-auto">
          {registrationResult.status === "pending_approval" &&
            "Your registration is under review. You'll receive an email once a decision is made. Please check your email (and spam folder) for updates."}

          {registrationResult.status === "pending_payment" &&
            "Your registration is saved. Payment information has been sent to your email. If you don't see it, check your spam or reach out to support@techinika.com."}

          {registrationResult.status === "confirmed" &&
            "Your registration is confirmed! Check-in information has been sent to your email. If you don't see it, check your spam or reach out to support@techinika.com."}

          {submitError && (
            <span className="text-red-500 block mt-2 font-medium">
              {submitError}
            </span>
          )}
        </p>

        <div className="bg-white border-2 border-slate-100 rounded-3xl p-8 max-w-sm mx-auto shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-primary" />

          <div className="flex justify-between items-start mb-6">
            <div className="text-left">
              <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
                Registration ID
              </p>
              <p className="font-mono text-sm font-bold">
                {registrationResult.id}
              </p>
            </div>

            <div className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded uppercase">
              {registrationResult.status.replace("_", " ")}
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl mb-6 flex items-center justify-center border border-slate-100">
            <div className="relative">
              <QrCode
                size={140}
                className={
                  registrationResult.status !== "confirmed"
                    ? "opacity-10 grayscale"
                    : "text-slate-800"
                }
              />

              {registrationResult.status !== "confirmed" && (
                <div className="absolute inset-0 flex items-center justify-center flex-col gap-1">
                  <Clock
                    size={32}
                    className="text-amber-500 animate-pulse"
                  />
                  <span className="text-[10px] font-bold text-amber-600 uppercase">
                    Action Pending
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Attendee</span>
              <span className="font-bold">
                {formAnswers["full_name"]}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Ticket</span>
              <span className="font-bold">
                {isFree ? "Free Entry" : selectedTicket?.name || "Standard"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex gap-4 justify-center flex-wrap">
          {registrationResult.status === "confirmed" && (
            <button className="px-8 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-all">
              Download Ticket
            </button>
          )}

          {registrationResult.status === "pending_payment" && (
            <button
              onClick={checkPaymentStatus}
              disabled={checkingPayment}
              className="px-8 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={checkingPayment ? "animate-spin" : ""}
              />
              {checkingPayment ? "Checking..." : "Check Payment Status"}
            </button>
          )}

          {paymentStatus === "confirmed" && (
            <p className="w-full text-green-600 font-bold text-center">
              Payment confirmed! Your registration is now confirmed.
            </p>
          )}

          {paymentStatus && paymentStatus !== "confirmed" && paymentStatus !== "error" && (
            <p className="w-full text-amber-600 font-medium text-center text-sm">
              Payment is still {paymentStatus}. If you've already paid, it may take a few minutes to process.
            </p>
          )}

          {paymentStatus === "error" && (
            <p className="w-full text-red-500 font-medium text-center text-sm">
              Could not check payment status. Please try again or contact support@techinika.com.
            </p>
          )}

          <Link href="/events">
            <button className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/80 transition-all">
              Back to Events
            </button>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-8 text-slate-400 text-xs uppercase font-bold tracking-widest">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} /> Secure Payment
        </div>
        <div className="flex items-center gap-2">
          <Zap size={16} /> Instant Checkout
        </div>
        <div className="flex items-center gap-2">
          <User size={16} /> Support Available
        </div>
      </div>
    </>
  );
}
