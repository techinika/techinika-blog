"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Printer,
  RefreshCw,
} from "lucide-react";
import TicketQrCode from "@/components/parts/events/TicketQrCode";

interface RegistrationPassData {
  registration: {
    id: string;
    status: string;
    ticketName: string;
    amount: number;
    currency: string;
    attendeeName: string;
    attendeeEmail: string;
    createdAt: string;
    checkedInAt?: string | null;
    token: string;
  };
  event: {
    id: string;
    title: string;
    slug: string;
    location?: string | null;
    format?: string | null;
    dateLabel?: string | null;
  } | null;
  invoice: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    paymentMethod?: string | null;
    paymentReference?: string | null;
    checkoutUrl?: string | null;
    token?: string | null;
  } | null;
}

export default function RegistrationPassPage({
  registrationId,
  initialToken,
}: {
  registrationId: string;
  initialToken?: string;
}) {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token") || initialToken || "";

  const [accessToken, setAccessToken] = useState(urlToken);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);

  const [data, setData] = useState<RegistrationPassData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadPass = useCallback(
    async (opts?: { tokenOverride?: string; emailOverride?: string }) => {
      const tok = opts?.tokenOverride ?? accessToken;
      const emailChallenge = opts?.emailOverride ?? verifiedEmail;

      setLoading(true);
      setError(null);

      try {
        let res: Response;
        if (tok) {
          res = await fetch(
            `/api/events/registration/${encodeURIComponent(registrationId)}?token=${encodeURIComponent(tok)}`,
          );
        } else {
          res = await fetch(
            `/api/events/registration/${encodeURIComponent(registrationId)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: emailChallenge }),
            },
          );
        }

        const payload = await res.json().catch(() => ({}));
        if (res.status === 403 && payload.requiresVerification) {
          setNeedsVerification(true);
          setData(null);
          if (emailChallenge) {
            setError(
              "That email does not match this registration. Please try again.",
            );
          }
          return;
        }

        if (!res.ok) {
          throw new Error(payload.error || "Failed to load registration");
        }

        setNeedsVerification(false);
        setData(payload as RegistrationPassData);
        if (payload.registration?.token) {
          setAccessToken(payload.registration.token);
        }
      } catch (err: any) {
        setError(err?.message || "Could not load ticket pass");
      } finally {
        setLoading(false);
      }
    },
    [registrationId, accessToken, verifiedEmail],
  );

  useEffect(() => {
    loadPass();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registrationId]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim().toLowerCase();
    if (!cleaned) return;
    setVerifiedEmail(cleaned);
    await loadPass({ tokenOverride: "", emailOverride: cleaned });
  };

  const handleCheckPayment = async () => {
    if (!data) return;
    setChecking(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/events/check-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: data.registration.id,
          token: data.registration.token || accessToken || undefined,
          email: verifiedEmail || undefined,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Check failed");
      await loadPass({
        tokenOverride: data.registration.token || accessToken,
        emailOverride: verifiedEmail,
      });
      setFeedback(
        payload.status === "confirmed"
          ? "Ticket confirmed!"
          : `Current status: ${String(payload.status || "pending").replace("_", " ")}`,
      );
    } catch (err: any) {
      setError(err?.message || "Could not refresh payment status");
    } finally {
      setChecking(false);
    }
  };

  const handleResendEmail = async () => {
    if (!data) return;
    setResending(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/events/resend-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: data.registration.id,
          token: data.registration.token || accessToken || undefined,
          email: verifiedEmail || undefined,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || "Could not send email");
      setFeedback("Email sent! Please check your inbox or spam folder.");
    } catch (err: any) {
      setError(err?.message || "Failed to resend email");
    } finally {
      setResending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          Loading your event pass...
        </div>
      </div>
    );
  }

  if (needsVerification) {
    return (
      <div className="min-h-screen bg-slate-50/60 py-14 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="bg-slate-950 p-7 text-white">
            <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-2">
              <Lock size={14} /> Ticket Pass Access
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Verify Your Email
            </h1>
            <p className="text-slate-300 text-sm mt-1">
              Enter the email address you registered with to view your QR pass.
            </p>
          </div>
          <form onSubmit={handleUnlock} className="p-7 space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {error}
              </div>
            )}
            <div>
              <label
                htmlFor="pass-email"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Registration Email
              </label>
              <input
                id="pass-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
            >
              View Ticket Pass
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50/60 py-14 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200/80 p-8 text-center shadow-xs">
          <h1 className="text-2xl font-extrabold text-slate-950 mb-2">
            Registration Not Found
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            {error || "We could not find that event registration."}
          </p>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const { registration, event, invoice } = data;
  const isConfirmed = registration.status === "confirmed";
  const isPendingPayment = registration.status === "pending_payment";
  const qrPayload =
    typeof window !== "undefined"
      ? `${window.location.origin}/events/registration/${registration.id}?token=${registration.token}`
      : registration.id;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-10 sm:py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <Link
            href={event?.slug ? `/events/${event.slug}` : "/events"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {event?.title ? "Event Details" : "All Events"}
          </Link>
          <p className="text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-1">
            Event Pass
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {event?.title || "Techinika Event Pass"}
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-300 text-sm mt-3">
            {event?.dateLabel && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} className="text-blue-300" />
                {event.dateLabel}
              </span>
            )}
            {event?.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-blue-300" />
                {event.location}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 mt-8">
        {error && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        {feedback && (
          <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 text-sm text-slate-800 font-medium">
            {feedback}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  isConfirmed
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {isConfirmed ? <CheckCircle2 size={22} /> : <Clock size={22} />}
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-slate-500">
                  Pass Status
                </p>
                <p className="text-base font-bold text-slate-950 capitalize">
                  {registration.status.replace("_", " ")}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Registration ID
              </p>
              <p className="font-mono text-xs text-slate-800">
                {registration.id}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center py-6">
            <div className="md:col-span-5">
              <TicketQrCode value={qrPayload} confirmed={isConfirmed} size={170} />
            </div>

            <div className="md:col-span-7 space-y-3 text-sm">
              <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500">Attendee</span>
                <span className="font-semibold text-slate-950">
                  {registration.attendeeName}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500">Email</span>
                <span className="text-slate-800 truncate">
                  {registration.attendeeEmail}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500">Ticket Tier</span>
                <span className="font-semibold text-slate-950">
                  {registration.ticketName}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <span className="text-slate-500">Price</span>
                <span className="font-bold text-slate-950 tabular-nums">
                  {registration.amount > 0
                    ? `${registration.amount.toLocaleString()} ${registration.currency}`
                    : "FREE"}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-wrap gap-3">
            {isPendingPayment && invoice?.checkoutUrl && (
              <Link
                href={invoice.checkoutUrl}
                className="px-6 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
              >
                <CreditCard size={16} />
                Pay {invoice.amount.toLocaleString()} {invoice.currency}
              </Link>
            )}

            {isPendingPayment && (
              <button
                type="button"
                onClick={handleCheckPayment}
                disabled={checking}
                className="px-5 py-3 bg-slate-100 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={checking ? "animate-spin" : ""}
                />
                {checking ? "Checking..." : "Check Payment Status"}
              </button>
            )}

            {isConfirmed && (
              <button
                type="button"
                onClick={() => window.print()}
                className="px-6 py-3 bg-slate-950 text-white rounded-xl font-semibold text-sm hover:bg-slate-800 transition-colors inline-flex items-center gap-2"
              >
                <Printer size={16} />
                Print Ticket Pass
              </button>
            )}

            <button
              type="button"
              onClick={handleResendEmail}
              disabled={resending}
              className="px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Mail size={15} />
              {resending ? "Sending..." : "Resend Email"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
