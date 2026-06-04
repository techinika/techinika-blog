import React from "react";
import {
  CheckCircle2,
  QrCode,
  Clock,
  ShieldCheck,
  Zap,
  User,
} from "lucide-react";
import Link from "next/link";

interface Props {
  registrationResult: any;
  submitError: string | null;
  formAnswers: Record<string, any>;
  isFree: boolean;
}

export default function RegistrationSuccessStep({
  registrationResult,
  submitError,
  formAnswers,
  isFree,
}: Props) {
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
                {isFree ? "Free Entry" : registrationResult.ticket?.name}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex gap-4 justify-center">
          {registrationResult.status === "confirmed" && (
            <button className="px-8 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-all">
              Download Ticket
            </button>
          )}

          <Link href="/events">
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/80 transition-all"
            >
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
