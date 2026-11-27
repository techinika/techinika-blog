"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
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
  ShieldCheck,
  Smartphone,
  Ticket,
} from "lucide-react";
import TicketQrCode from "@/components/parts/events/TicketQrCode";
import { generateTicketReceiptPdf } from "@/lib/ticket-pdf";
import {
  cacheTicketUrlsInServiceWorker,
  saveOfflineTicket,
} from "@/lib/offline-tickets";

interface InvoiceData {
  invoice: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    provider?: string | null;
    paymentMethod?: string | null;
    providerTxRef?: string | null;
    paymentReference?: string | null;
    payerPhone?: string | null;
    paidAt?: string | null;
    token: string;
  };
  registration: {
    id: string;
    status: string;
    ticketName: string;
    attendeeName: string;
    attendeeEmail: string;
    attendeePhone?: string;
    ticketUrl: string;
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
  paymentOptions: {
    paypackConfigured: boolean;
    paypackSupported: boolean;
    pesapalConfigured: boolean;
    momoCode: string | null;
    momoName: string;
  };
}

export default function EventPaymentPage({
  invoiceId,
  initialToken,
}: {
  invoiceId: string;
  initialToken?: string;
}) {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token") || initialToken || "";
  const callbackOrderTrackingId =
    searchParams.get("OrderTrackingId") ||
    searchParams.get("orderTrackingId") ||
    "";

  const [accessToken, setAccessToken] = useState(urlToken);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);

  const [data, setData] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedGatewayMethod, setSelectedGatewayMethod] = useState<
    "mobile_money" | "card"
  >("mobile_money");
  const [mobilePhone, setMobilePhone] = useState("");
  const [initiating, setInitiating] = useState(false);
  const [momoPushState, setMomoPushState] = useState<{
    active: boolean;
    phone: string;
    network: "mtn_momo" | "airtel_money";
    ref: string;
  } | null>(null);

  const [payerPhone, setPayerPhone] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [submittingRef, setSubmittingRef] = useState(false);

  const [checking, setChecking] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const pollCountRef = useRef(0);

  const loadInvoice = useCallback(
    async (opts?: { tokenOverride?: string; emailOverride?: string }) => {
      const tok = opts?.tokenOverride ?? accessToken;
      const emailChallenge = opts?.emailOverride ?? verifiedEmail;

      setLoading(true);
      setError(null);

      try {
        let res: Response;
        if (tok) {
          res = await fetch(
            `/api/events/pay/${encodeURIComponent(invoiceId)}?token=${encodeURIComponent(tok)}`,
          );
        } else {
          res = await fetch(`/api/events/pay/${encodeURIComponent(invoiceId)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: emailChallenge }),
          });
        }

        const payload = await res.json().catch(() => ({}));

        if (res.status === 403 && payload.requiresVerification) {
          setNeedsVerification(true);
          setData(null);
          if (emailChallenge) {
            setError("That email does not match this invoice. Please try again.");
          }
          return null;
        }

        if (!res.ok) {
          throw new Error(payload.error || "Could not load invoice");
        }

        const loaded = payload as InvoiceData;
        setNeedsVerification(false);
        setData(loaded);

        if (loaded.invoice?.token) {
          setAccessToken(loaded.invoice.token);
        }

        const prefillPhone =
          loaded.registration?.attendeePhone ||
          loaded.invoice?.payerPhone ||
          "";
        if (prefillPhone) {
          setMobilePhone((prev) => prev || prefillPhone);
          setPayerPhone((prev) => prev || prefillPhone);
        }

        if (
          loaded.paymentOptions &&
          !(
            loaded.paymentOptions.paypackConfigured &&
            loaded.paymentOptions.paypackSupported
          ) &&
          loaded.paymentOptions.pesapalConfigured
        ) {
          setSelectedGatewayMethod("card");
        }

        if (
          loaded.registration?.status === "confirmed" ||
          loaded.invoice?.status === "paid"
        ) {
          const origin =
            typeof window !== "undefined"
              ? window.location.origin
              : "https://techinika.com";
          const passQrUrl = `${origin}/events/registration/${loaded.registration.id}?token=${loaded.registration.token}`;

          void saveOfflineTicket({
            registrationId: loaded.registration.id,
            status: loaded.registration.status,
            ticketName: loaded.registration.ticketName,
            amount: loaded.invoice.amount,
            currency: loaded.invoice.currency,
            attendeeName: loaded.registration.attendeeName,
            attendeeEmail: loaded.registration.attendeeEmail,
            createdAt: loaded.invoice.paidAt || new Date().toISOString(),
            token: loaded.registration.token,
            event: loaded.event,
            invoice: {
              id: loaded.invoice.id,
              amount: loaded.invoice.amount,
              currency: loaded.invoice.currency,
              status: loaded.invoice.status,
              paymentMethod: loaded.invoice.paymentMethod,
              paymentReference: loaded.invoice.paymentReference,
              paidAt: loaded.invoice.paidAt,
              token: loaded.invoice.token,
            },
            qrPayload: passQrUrl,
            savedAt: new Date().toISOString(),
          });
          void cacheTicketUrlsInServiceWorker(
            loaded.registration.id,
            loaded.registration.token,
          );
        }

        return loaded;
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : "Failed to load invoice details",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [invoiceId, accessToken, verifiedEmail],
  );

  const verifyPaymentStatus = useCallback(
    async (
      loadedData?: InvoiceData | null,
      trackingId?: string,
      silent = false,
    ) => {
      const target = loadedData ?? data;
      if (!target?.registration?.id) return null;

      if (!silent) {
        setChecking(true);
        setActionMessage(null);
        setError(null);
      }

      try {
        const res = await fetch("/api/events/check-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrationId: target.registration.id,
            token: target.registration.token || undefined,
            invoiceToken: target.invoice.token || accessToken || undefined,
            email: verifiedEmail || undefined,
            orderTrackingId: trackingId || undefined,
          }),
        });

        const result = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(result.error || "Failed to verify payment");
        }

        if (result.status === "confirmed" || result.invoiceStatus === "paid") {
          setMomoPushState(null);
          setActionMessage(
            "Payment confirmed! Your QR ticket pass is unlocked below.",
          );
          await loadInvoice({
            tokenOverride: target.invoice.token || accessToken,
            emailOverride: verifiedEmail,
          });
          return "paid";
        }

        if (result.providerStatus === "failed") {
          setMomoPushState(null);
          setError(
            result.providerReason ||
              "Payment failed or was cancelled. Please try again.",
          );
          return "failed";
        }

        if (!silent) {
          if (result.invoiceStatus === "pending_verification") {
            setActionMessage(
              "Your payment reference is awaiting organizer verification.",
            );
          } else {
            setActionMessage(
              "Payment is still pending. Approve the Mobile Money prompt on your phone or try again shortly.",
            );
          }
          await loadInvoice({
            tokenOverride: target.invoice.token || accessToken,
            emailOverride: verifiedEmail,
          });
        }

        return "pending";
      } catch (err: unknown) {
        if (!silent) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not check payment status right now.",
          );
        }
        return "error";
      } finally {
        if (!silent) {
          setChecking(false);
        }
      }
    },
    [data, accessToken, verifiedEmail, loadInvoice],
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void (async () => {
        const loaded = await loadInvoice();
        if (!active || !loaded) return;

        if (callbackOrderTrackingId && loaded.invoice.status !== "paid") {
          await verifyPaymentStatus(loaded, callbackOrderTrackingId);
        }
      })();
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
    // Only run on mount / Pesapal callback params change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoiceId, callbackOrderTrackingId]);

  // Poll Paypack status automatically while awaiting phone PIN approval
  useEffect(() => {
    if (!momoPushState?.active || !data || data.invoice.status === "paid") {
      return;
    }

    pollCountRef.current = 0;
    const interval = setInterval(async () => {
      pollCountRef.current += 1;
      const outcome = await verifyPaymentStatus(data, undefined, true);
      if (outcome === "paid" || outcome === "failed" || pollCountRef.current >= 30) {
        clearInterval(interval);
        if (pollCountRef.current >= 30 && outcome === "pending") {
          setActionMessage(
            "Still waiting for confirmation. If you entered your PIN, click 'Check Status' below.",
          );
        }
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [momoPushState, data, verifyPaymentStatus]);

  const handleEmailUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim().toLowerCase();
    if (!cleaned) return;
    setVerifiedEmail(cleaned);
    await loadInvoice({ tokenOverride: "", emailOverride: cleaned });
  };

  const handleOnlinePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;

    setInitiating(true);
    setError(null);
    setActionMessage(null);

    try {
      const res = await fetch("/api/events/pay/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: data.invoice.id,
          token: data.invoice.token || accessToken || undefined,
          email: verifiedEmail || undefined,
          method: selectedGatewayMethod,
          phone:
            selectedGatewayMethod === "mobile_money"
              ? mobilePhone.trim()
              : undefined,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.success) {
        throw new Error(payload.error || "Unable to start online checkout");
      }

      if (payload.mode === "push") {
        setMomoPushState({
          active: true,
          phone: payload.phone || mobilePhone.trim(),
          network: payload.network || "mtn_momo",
          ref: payload.ref || "",
        });
        setActionMessage(
          `Payment prompt sent to ${payload.phone}. Enter your Mobile Money PIN on your phone to confirm.`,
        );
        await loadInvoice({
          tokenOverride: data.invoice.token || accessToken,
          emailOverride: verifiedEmail,
        });
        setInitiating(false);
        return;
      }

      if (payload.mode === "redirect" && payload.checkoutUrl) {
        window.location.assign(payload.checkoutUrl);
        return;
      }

      throw new Error("Unexpected response from payment service");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not start online checkout.",
      );
      setInitiating(false);
    }
  };

  const handleSubmitReference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setSubmittingRef(true);
    setError(null);
    setActionMessage(null);

    try {
      const res = await fetch("/api/events/pay/submit-reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: data.invoice.id,
          token: data.invoice.token || accessToken || undefined,
          email: verifiedEmail || undefined,
          paymentMethod: "momo_manual",
          payerPhone: payerPhone.trim(),
          paymentReference: paymentReference.trim(),
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || "Failed to submit payment reference");
      }

      setActionMessage(
        "Reference submitted! Our team will verify your transfer and email your confirmed ticket pass.",
      );
      await loadInvoice({
        tokenOverride: data.invoice.token || accessToken,
        emailOverride: verifiedEmail,
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit payment reference.",
      );
    } finally {
      setSubmittingRef(false);
    }
  };

  const handleResendTicketEmail = async () => {
    if (!data?.registration?.id) return;
    setResendingEmail(true);
    setActionMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/events/resend-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: data.registration.id,
          token: data.registration.token || undefined,
          email: verifiedEmail || undefined,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || "Failed to resend email");
      }
      setActionMessage("Ticket email sent! Check your inbox or spam folder.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not resend email right now.",
      );
    } finally {
      setResendingEmail(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!data) return;
    const confirmed =
      data.invoice.status === "paid" || data.registration.status === "confirmed";
    if (!confirmed) return;

    setDownloadingPdf(true);
    setActionMessage(null);
    setError(null);

    try {
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://techinika.com";
      const passQrUrl = `${origin}${data.registration.ticketUrl}`;

      await generateTicketReceiptPdf({
        registration: {
          id: data.registration.id,
          status: "confirmed",
          ticketName: data.registration.ticketName,
          amount: data.invoice.amount,
          currency: data.invoice.currency,
          attendeeName: data.registration.attendeeName,
          attendeeEmail: data.registration.attendeeEmail,
        },
        event: data.event,
        invoice: {
          id: data.invoice.id,
          amount: data.invoice.amount,
          currency: data.invoice.currency,
          status: data.invoice.status,
          paymentMethod: data.invoice.paymentMethod,
          paymentReference: data.invoice.paymentReference,
          paidAt: data.invoice.paidAt,
        },
        qrPayload: passQrUrl,
      });

      setActionMessage("Your branded PDF ticket receipt has been downloaded.");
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          Loading ticket checkout...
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
              <Lock size={14} /> Attendee Verification
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Verify Your Email
            </h1>
            <p className="text-slate-300 text-sm mt-1">
              Enter the email address used during registration to access this invoice.
            </p>
          </div>
          <form onSubmit={handleEmailUnlock} className="p-7 space-y-4">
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
                htmlFor="verify-email"
                className="block text-sm font-semibold text-slate-700 mb-1.5"
              >
                Registration Email
              </label>
              <input
                id="verify-email"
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
              Continue to Checkout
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
            Invoice Unavailable
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            {error || "We could not locate this ticket invoice."}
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

  const { invoice, registration, event, paymentOptions } = data;
  const isPaid = invoice.status === "paid" || registration.status === "confirmed";
  const isPendingVerification = invoice.status === "pending_verification";
  const isAwaitingApproval = registration.status === "pending_approval";

  const hasPaypackOption =
    paymentOptions.paypackConfigured && paymentOptions.paypackSupported;
  const hasPesapalOption = paymentOptions.pesapalConfigured;
  const hasAnyOnlineGateway = hasPaypackOption || hasPesapalOption;

  const ticketQrValue =
    typeof window !== "undefined"
      ? `${window.location.origin}${registration.ticketUrl}`
      : registration.id;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-10 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href={event?.slug ? `/events/${event.slug}` : "/events"}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {event?.title ? "Back to Event" : "All Events"}
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-1.5">
                {isPaid ? "Paid Ticket Receipt" : "Ticket Checkout"}
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {event?.title || "Event Ticket Checkout"}
              </h1>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-400 uppercase tracking-wider">
                Total Amount
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                {invoice.amount.toLocaleString()} {invoice.currency}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {error && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {actionMessage && (
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-sm text-slate-800 font-medium">
                {actionMessage}
              </div>
            )}

            {isPaid ? (
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 text-center">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={28} />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-950 mb-2">
                  Payment Confirmed
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
                  Your ticket for <strong>{event?.title}</strong> is active.
                  Present the QR code below at check-in.
                </p>

                <div className="max-w-xs mx-auto">
                  <TicketQrCode value={ticketQrValue} confirmed size={160} />
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={downloadingPdf}
                    className="px-6 py-3 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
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
                    className="px-5 py-3 bg-slate-950 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-2"
                  >
                    <Printer size={16} />
                    Print Ticket
                  </button>
                  <button
                    type="button"
                    onClick={handleResendTicketEmail}
                    disabled={resendingEmail}
                    className="px-5 py-3 bg-white border border-slate-200 text-slate-800 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    <Mail size={15} />
                    {resendingEmail ? "Sending..." : "Email Ticket Copy"}
                  </button>
                  <Link
                    href={registration.ticketUrl}
                    className="px-5 py-3 bg-slate-100 text-slate-800 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors"
                  >
                    Open Ticket Pass
                  </Link>
                </div>
              </section>
            ) : isAwaitingApproval ? (
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-xl font-bold text-slate-950 mb-1">
                      Awaiting Organizer Approval
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      This event requires approval before ticket payment opens.
                      You will receive an email once your application is
                      approved, and you can refresh this page anytime.
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              <>
                {isPendingVerification && (
                  <section className="bg-amber-50/80 border border-amber-200 rounded-2xl p-6">
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-base font-bold text-amber-950">
                          Payment Reference Under Verification
                        </h2>
                        <p className="text-sm text-amber-900 mt-1">
                          Reference submitted:{" "}
                          <span className="font-mono font-semibold">
                            {invoice.paymentReference}
                          </span>
                          . Once verified, your ticket will confirm automatically
                          and arrive by email.
                        </p>
                      </div>
                    </div>
                  </section>
                )}

                {hasAnyOnlineGateway && (
                  <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
                    <h2 className="text-lg font-bold text-slate-950 mb-1">
                      Pay Online
                    </h2>
                    <p className="text-sm text-slate-600 mb-5">
                      Choose Mobile Money (Paypack) or Card (Pesapal) to confirm
                      your ticket immediately.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                      {hasPaypackOption && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGatewayMethod("mobile_money");
                            setError(null);
                          }}
                          className={`p-4 rounded-xl border text-left transition-all flex items-center gap-3 ${
                            selectedGatewayMethod === "mobile_money"
                              ? "border-primary bg-blue-50/50 ring-2 ring-primary/15"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <Smartphone className="w-5 h-5 text-primary shrink-0" />
                          <div>
                            <div className="text-sm font-bold text-slate-950">
                              MTN MoMo &amp; Airtel
                            </div>
                            <div className="text-xs text-slate-500">
                              Instant push via Paypack
                            </div>
                          </div>
                        </button>
                      )}

                      {hasPesapalOption && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGatewayMethod("card");
                            setMomoPushState(null);
                            setError(null);
                          }}
                          className={`p-4 rounded-xl border text-left transition-all flex items-center gap-3 ${
                            selectedGatewayMethod === "card"
                              ? "border-primary bg-blue-50/50 ring-2 ring-primary/15"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <CreditCard className="w-5 h-5 text-primary shrink-0" />
                          <div>
                            <div className="text-sm font-bold text-slate-950">
                              Card Payment
                            </div>
                            <div className="text-xs text-slate-500">
                              Visa &amp; Mastercard via Pesapal
                            </div>
                          </div>
                        </button>
                      )}
                    </div>

                    {paymentOptions.paypackConfigured &&
                      !paymentOptions.paypackSupported && (
                        <p className="text-xs text-slate-500 mb-4">
                          Mobile Money (Paypack) supports RWF invoices. Please
                          complete this {invoice.currency} ticket payment by card.
                        </p>
                      )}

                    {momoPushState?.active &&
                    selectedGatewayMethod === "mobile_money" ? (
                      <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-5 space-y-4">
                        <div className="flex items-start gap-3">
                          <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-bold text-slate-950">
                              Approve Payment on Your Phone
                            </h3>
                            <p className="text-sm text-slate-700 mt-1">
                              We sent a{" "}
                              <span className="font-semibold">
                                {momoPushState.network === "airtel_money"
                                  ? "Airtel Money"
                                  : "MTN MoMo"}
                              </span>{" "}
                              prompt for{" "}
                              <strong className="tabular-nums">
                                {invoice.amount.toLocaleString()} {invoice.currency}
                              </strong>{" "}
                              to{" "}
                              <span className="font-mono font-semibold">
                                {momoPushState.phone}
                              </span>
                              . Enter your Mobile Money PIN to finish.
                            </p>
                            {momoPushState.network === "mtn_momo" && (
                              <p className="text-xs text-slate-600 mt-1.5">
                                If no popup appears, dial{" "}
                                <span className="font-mono font-semibold">
                                  *182*7*1#
                                </span>{" "}
                                on your MTN line to approve the pending request.
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => verifyPaymentStatus()}
                            disabled={checking}
                            className="px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors inline-flex items-center gap-2"
                          >
                            <RefreshCw
                              size={15}
                              className={checking ? "animate-spin" : ""}
                            />
                            {checking ? "Checking..." : "I've Approved — Check Status"}
                          </button>

                          <button
                            type="button"
                            onClick={() => setMomoPushState(null)}
                            className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                          >
                            Change Phone Number
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleOnlinePayment} className="space-y-4">
                        {selectedGatewayMethod === "mobile_money" &&
                          hasPaypackOption && (
                            <div>
                              <label
                                htmlFor="paypack-phone"
                                className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                              >
                                MTN MoMo or Airtel Money Number *
                              </label>
                              <input
                                id="paypack-phone"
                                type="tel"
                                required
                                value={mobilePhone}
                                onChange={(e) => setMobilePhone(e.target.value)}
                                placeholder="078XXXXXXX or 072XXXXXXX"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                              />
                              <p className="text-xs text-slate-500 mt-1.5">
                                Supports MTN MoMo (078/079) and Airtel Money
                                (072/073). You will confirm with your PIN on your
                                handset.
                              </p>
                            </div>
                          )}

                        {selectedGatewayMethod === "card" && hasPesapalOption && (
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-sm text-slate-600">
                            You will be redirected securely to Pesapal to pay
                            with Visa or Mastercard and returned straight back to
                            your ticket pass.
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={initiating}
                          className="w-full py-3.5 px-6 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                        >
                          {initiating ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              {selectedGatewayMethod === "card"
                                ? "Redirecting to Pesapal..."
                                : "Sending Mobile Money Prompt..."}
                            </>
                          ) : (
                            <>
                              <ShieldCheck size={17} />
                              {selectedGatewayMethod === "card"
                                ? `Pay ${invoice.amount.toLocaleString()} ${invoice.currency} by Card`
                                : `Send Mobile Money Prompt (${invoice.amount.toLocaleString()} ${invoice.currency})`}
                            </>
                          )}
                        </button>
                      </form>
                    )}
                  </section>
                )}

                {(paymentOptions.momoCode || !hasAnyOnlineGateway) && (
                  <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
                    <h2 className="text-lg font-bold text-slate-950 mb-1">
                      {hasAnyOnlineGateway
                        ? "Or Submit Manual Transfer Reference"
                        : "Pay via Mobile Money / Transfer"}
                    </h2>
                    <p className="text-sm text-slate-600 mb-5">
                      {paymentOptions.momoCode
                        ? `Send ${invoice.amount.toLocaleString()} ${invoice.currency} to MoMo Pay code ${paymentOptions.momoCode} (${paymentOptions.momoName}), then submit your transaction reference below.`
                        : "Already paid via Mobile Money or bank transfer? Submit your transaction reference below for verification."}
                    </p>

                    {paymentOptions.momoCode && (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 mb-5 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div>
                          <span className="text-slate-500">MoMo Pay Code: </span>
                          <span className="font-mono font-bold text-slate-950">
                            {paymentOptions.momoCode}
                          </span>
                        </div>
                        <span className="text-slate-600 font-medium">
                          {paymentOptions.momoName}
                        </span>
                      </div>
                    )}

                    <form onSubmit={handleSubmitReference} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="payer-phone"
                            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                          >
                            Phone Number Used
                          </label>
                          <input
                            id="payer-phone"
                            type="tel"
                            value={payerPhone}
                            onChange={(e) => setPayerPhone(e.target.value)}
                            placeholder="+250 78..."
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="payment-ref"
                            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                          >
                            Transaction ID / Reference *
                          </label>
                          <input
                            id="payment-ref"
                            type="text"
                            required
                            minLength={4}
                            value={paymentReference}
                            onChange={(e) => setPaymentReference(e.target.value)}
                            placeholder="e.g. TXN-12345678"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={submittingRef}
                          className="px-6 py-3 bg-slate-950 text-white rounded-xl font-semibold text-sm hover:bg-slate-800 disabled:opacity-50 transition-colors"
                        >
                          {submittingRef
                            ? "Submitting..."
                            : "Submit Payment Reference"}
                        </button>

                        <button
                          type="button"
                          onClick={() => verifyPaymentStatus()}
                          disabled={checking}
                          className="px-5 py-3 bg-slate-100 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-200 disabled:opacity-50 transition-colors inline-flex items-center gap-2"
                        >
                          <RefreshCw
                            size={15}
                            className={checking ? "animate-spin" : ""}
                          />
                          {checking ? "Checking..." : "Check Status"}
                        </button>
                      </div>
                    </form>
                  </section>
                )}

                {hasAnyOnlineGateway &&
                  !paymentOptions.momoCode &&
                  invoice.provider && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => verifyPaymentStatus()}
                        disabled={checking}
                        className="px-5 py-2.5 bg-white border border-slate-200 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-50 disabled:opacity-50 transition-colors inline-flex items-center gap-2"
                      >
                        <RefreshCw
                          size={15}
                          className={checking ? "animate-spin" : ""}
                        />
                        {checking ? "Checking..." : "Refresh Payment Status"}
                      </button>
                    </div>
                  )}
              </>
            )}
          </div>

          <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-950">
                Order Summary
              </h2>
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                {invoice.status.replace("_", " ")}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              {event?.dateLabel && (
                <div className="flex items-start gap-2.5 text-slate-700">
                  <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{event.dateLabel}</span>
                </div>
              )}
              {event?.location && (
                <div className="flex items-start gap-2.5 text-slate-700">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>{event.location}</span>
                </div>
              )}
              <div className="flex items-start gap-2.5 text-slate-700">
                <Ticket className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>{registration.ticketName}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Attendee</span>
                <span className="font-semibold text-slate-900">
                  {registration.attendeeName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Email</span>
                <span className="text-slate-800 truncate">
                  {registration.attendeeEmail}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Invoice ID</span>
                <span className="font-mono text-xs text-slate-700 truncate">
                  {invoice.id}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-3 border-t border-slate-100 text-base font-bold text-slate-950">
                <span>Total</span>
                <span className="tabular-nums">
                  {invoice.amount.toLocaleString()} {invoice.currency}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href={registration.ticketUrl}
                className="text-xs font-semibold text-primary hover:underline"
              >
                View full registration pass &rarr;
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
