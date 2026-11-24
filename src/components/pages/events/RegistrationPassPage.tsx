"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Printer,
  RefreshCw,
  Share2,
  Ticket,
  WifiOff,
} from "lucide-react";
import TicketQrCode from "@/components/parts/events/TicketQrCode";
import {
  createTicketReceiptPdfFile,
  generateTicketReceiptPdf,
} from "@/lib/ticket-pdf";
import {
  cacheTicketUrlsInServiceWorker,
  getOfflineTicket,
  saveOfflineTicket,
  type OfflineTicketRecord,
} from "@/lib/offline-tickets";
import { useOnlineStatus } from "@/components/ui/OfflineIndicator";
import { safeFormatDate } from "@/lib/utils";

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
    paidAt?: string | null;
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

  const isOnline = useOnlineStatus();
  const [accessToken, setAccessToken] = useState(urlToken);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);

  const [data, setData] = useState<RegistrationPassData | null>(null);
  const [isOfflineCopy, setIsOfflineCopy] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const tryLoadOfflineFallback = useCallback(
    async (tok: string, emailChallenge: string): Promise<"loaded" | "verify" | "none"> => {
      const cached: OfflineTicketRecord | null =
        await getOfflineTicket(registrationId);
      if (!cached) return "none";

      const tokenMatches = Boolean(tok && cached.token && tok === cached.token);
      const emailMatches = Boolean(
        emailChallenge &&
          cached.attendeeEmail &&
          emailChallenge === cached.attendeeEmail.toLowerCase(),
      );

      if (tokenMatches || emailMatches) {
        setNeedsVerification(false);
        setIsOfflineCopy(true);
        setSavedAt(cached.savedAt);
        setData({
          registration: {
            id: cached.registrationId,
            status: cached.status,
            ticketName: cached.ticketName,
            amount: cached.amount,
            currency: cached.currency,
            attendeeName: cached.attendeeName,
            attendeeEmail: cached.attendeeEmail,
            createdAt: cached.createdAt,
            checkedInAt: cached.checkedInAt ?? null,
            token: cached.token,
          },
          event: cached.event,
          invoice: cached.invoice,
        });
        if (cached.token) {
          setAccessToken(cached.token);
        }
        return "loaded";
      }

      if (!tok) {
        setNeedsVerification(true);
        setData(null);
        if (emailChallenge) {
          setError(
            "That email does not match this saved registration. Please try again.",
          );
        }
        return "verify";
      }

      return "none";
    },
    [registrationId],
  );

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

        if (res.status === 503) {
          const offlineOutcome = await tryLoadOfflineFallback(tok, emailChallenge);
          if (offlineOutcome !== "none") return;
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

        const loaded = payload as RegistrationPassData;
        setNeedsVerification(false);
        setIsOfflineCopy(false);
        setData(loaded);
        if (loaded.registration?.token) {
          setAccessToken(loaded.registration.token);
        }

        const nowIso = new Date().toISOString();
        setSavedAt(nowIso);
        const origin =
          typeof window !== "undefined"
            ? window.location.origin
            : "https://techinika.com";
        const qrPayloadUrl = `${origin}/events/registration/${loaded.registration.id}?token=${loaded.registration.token}`;

        void saveOfflineTicket({
          registrationId: loaded.registration.id,
          status: loaded.registration.status,
          ticketName: loaded.registration.ticketName,
          amount: loaded.registration.amount,
          currency: loaded.registration.currency,
          attendeeName: loaded.registration.attendeeName,
          attendeeEmail: loaded.registration.attendeeEmail,
          createdAt: loaded.registration.createdAt,
          checkedInAt: loaded.registration.checkedInAt ?? null,
          token: loaded.registration.token,
          event: loaded.event,
          invoice: loaded.invoice,
          qrPayload: qrPayloadUrl,
          savedAt: nowIso,
        });
        void cacheTicketUrlsInServiceWorker(
          loaded.registration.id,
          loaded.registration.token,
        );
      } catch (err: unknown) {
        const offlineOutcome = await tryLoadOfflineFallback(tok, emailChallenge);
        if (offlineOutcome !== "none") return;

        setError(
          err instanceof Error ? err.message : "Could not load ticket pass",
        );
      } finally {
        setLoading(false);
      }
    },
    [registrationId, accessToken, verifiedEmail, tryLoadOfflineFallback],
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

  const handleDownloadPdf = async () => {
    if (!data || data.registration.status !== "confirmed") return;
    setDownloadingPdf(true);
    setError(null);
    setFeedback(null);

    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "https://techinika.com";
      const passQrUrl = `${origin}/events/registration/${data.registration.id}?token=${data.registration.token}`;

      await generateTicketReceiptPdf({
        registration: data.registration,
        event: data.event,
        invoice: data.invoice,
        qrPayload: passQrUrl,
      });

      setFeedback("Your branded PDF ticket receipt has been downloaded.");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate your PDF ticket right now.",
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleShareTicket = async () => {
    if (!data) return;
    setSharing(true);
    setError(null);
    setFeedback(null);

    const { registration: reg, event: ev, invoice: inv } = data;
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://techinika.com";
    const passUrl = `${origin}/events/registration/${reg.id}?token=${reg.token}`;
    const eventTitle = ev?.title || "Techinika Event Pass";

    const detailsText = [
      `Event: ${eventTitle}`,
      ev?.dateLabel ? `Date: ${ev.dateLabel}` : null,
      ev?.location ? `Location: ${ev.location}` : null,
      `Attendee: ${reg.attendeeName}`,
      `Ticket: ${reg.ticketName}`,
      `Status: ${reg.status.replace("_", " ").toUpperCase()}`,
      `Registration ID: ${reg.id}`,
      "",
      "Open ticket pass & PDF download:",
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    const copyFallback = async () => {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${detailsText}\n${passUrl}`);
        setCopiedShare(true);
        setFeedback("Ticket details and pass link copied to clipboard.");
        setTimeout(() => setCopiedShare(false), 2500);
        return true;
      }
      return false;
    };

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        if (reg.status === "confirmed" && typeof navigator.canShare === "function") {
          try {
            const pdfFile = await createTicketReceiptPdfFile({
              registration: reg,
              event: ev,
              invoice: inv,
              qrPayload: passUrl,
            });
            const fileShareData: ShareData = {
              title: `${eventTitle} — Event Ticket`,
              text: `${detailsText}\n${passUrl}`,
              files: [pdfFile],
            };
            if (navigator.canShare(fileShareData)) {
              await navigator.share(fileShareData);
              setFeedback("Ticket PDF and details shared.");
              return;
            }
          } catch (fileShareErr: unknown) {
            if (
              fileShareErr instanceof Error &&
              fileShareErr.name === "AbortError"
            ) {
              return;
            }
            // Fall through to link + text share below
          }
        }

        await navigator.share({
          title: `${eventTitle} — Event Ticket`,
          text: detailsText,
          url: passUrl,
        });
        setFeedback("Ticket details shared.");
        return;
      }

      const copied = await copyFallback();
      if (!copied) {
        setError("Sharing is not supported in this browser.");
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      try {
        const copied = await copyFallback();
        if (!copied) {
          setError("Could not share your ticket right now.");
        }
      } catch {
        setError("Could not share your ticket right now.");
      }
    } finally {
      setSharing(false);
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
        {(isOfflineCopy || !isOnline) && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-medium">
              <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Offline copy loaded from this device
                {savedAt
                  ? ` (synced ${safeFormatDate(savedAt, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })})`
                  : ""}
                . QR check-in and PDF download work without internet.
              </span>
            </div>
            <Link
              href="/events/my-tickets"
              className="text-xs font-bold text-amber-950 underline hover:no-underline"
            >
              All Saved Tickets
            </Link>
          </div>
        )}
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
              <>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="px-6 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                >
                  {downloadingPdf ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  {downloadingPdf ? "Generating PDF..." : "Download PDF Ticket"}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-3 bg-slate-950 text-white rounded-xl font-semibold text-sm hover:bg-slate-800 transition-colors inline-flex items-center gap-2"
                >
                  <Printer size={16} />
                  Print Ticket Pass
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleShareTicket}
              disabled={sharing}
              className="px-5 py-3 bg-white border border-slate-200 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              {sharing ? (
                <Loader2 size={15} className="animate-spin" />
              ) : copiedShare ? (
                <Check size={15} className="text-emerald-600" />
              ) : (
                <Share2 size={15} />
              )}
              {sharing ? "Sharing..." : copiedShare ? "Copied Link" : "Share"}
            </button>

            <button
              type="button"
              onClick={handleResendEmail}
              disabled={resending || !isOnline || isOfflineCopy}
              className="px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Mail size={15} />
              {resending ? "Sending..." : "Resend Email"}
            </button>

            <Link
              href="/events/my-tickets"
              className="px-5 py-3 bg-slate-100 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors inline-flex items-center gap-2"
            >
              <Ticket size={15} />
              My Saved Tickets
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
