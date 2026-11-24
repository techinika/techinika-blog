import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ShieldCheck,
  Zap,
  User,
  RefreshCw,
  Printer,
  CreditCard,
  Mail,
  ExternalLink,
  Download,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import TicketQrCode from "@/components/parts/events/TicketQrCode";
import type { RegistrationSubmitResponse } from "@/components/parts/events/eventRegistration";
import { generateTicketReceiptPdf } from "@/lib/ticket-pdf";
import { safeFormatDate } from "@/lib/utils";
import type { EventInterface } from "@/types/event";
import {
  cacheTicketUrlsInServiceWorker,
  saveOfflineTicket,
} from "@/lib/offline-tickets";

interface Props {
  registrationResult: RegistrationSubmitResponse;
  submitError: string | null;
  formAnswers: Record<string, any>;
  isFree: boolean;
  selectedTicket: any;
  event?: EventInterface | null;
}

export default function RegistrationSuccessStep({
  registrationResult,
  submitError,
  formAnswers,
  isFree,
  selectedTicket,
  event,
}: Props) {
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);

  const reg = registrationResult?.registration;
  const currentStatus =
    paymentStatus === "confirmed"
      ? "confirmed"
      : reg?.status || "confirmed";

  const ticketName =
    reg?.ticketName ||
    selectedTicket?.name ||
    (isFree ? "Free Entry" : "Standard Ticket");
  const amount =
    typeof reg?.amount === "number"
      ? reg.amount
      : Number(selectedTicket?.price) || 0;
  const currency = reg?.currency || selectedTicket?.currency || "RWF";

  const checkoutUrl = registrationResult?.checkoutUrl || null;
  const ticketUrl = registrationResult?.ticketUrl || null;
  const qrPayload =
    typeof window !== "undefined" && ticketUrl
      ? `${window.location.origin}${ticketUrl}`
      : reg?.id || "";

  const attendeeName =
    typeof formAnswers["full_name"] === "string"
      ? formAnswers["full_name"]
      : "Guest";
  const attendeeEmail =
    typeof formAnswers["email"] === "string" ? formAnswers["email"] : "";

  useEffect(() => {
    if (currentStatus !== "confirmed" || !reg?.id) return;

    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://techinika.com";
    const fullQrUrl = ticketUrl ? `${origin}${ticketUrl}` : reg.id;

    void saveOfflineTicket({
      registrationId: reg.id,
      status: "confirmed",
      ticketName,
      amount,
      currency,
      attendeeName,
      attendeeEmail,
      createdAt: new Date().toISOString(),
      token: reg.token || "",
      event: event
        ? {
            id: event.id,
            title: event.title,
            slug: event.slug,
            location: event.location,
            format: event.format,
            dateLabel: event.start_date
              ? safeFormatDate(event.start_date)
              : null,
          }
        : null,
      invoice: registrationResult?.invoiceId
        ? {
            id: registrationResult.invoiceId,
            amount,
            currency,
            status: "paid",
          }
        : null,
      qrPayload: fullQrUrl,
      savedAt: new Date().toISOString(),
    });
    void cacheTicketUrlsInServiceWorker(reg.id, reg.token);
  }, [
    currentStatus,
    reg?.id,
    reg?.token,
    ticketName,
    amount,
    currency,
    attendeeName,
    attendeeEmail,
    ticketUrl,
    event,
    registrationResult?.invoiceId,
  ]);

  const checkPaymentStatus = async () => {
    if (!reg?.id) return;
    setCheckingPayment(true);
    setPaymentStatus(null);

    try {
      const response = await fetch("/api/events/check-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: reg.id,
          token: reg.token || undefined,
          email:
            typeof formAnswers["email"] === "string"
              ? formAnswers["email"].trim()
              : undefined,
        }),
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

  const handleResendEmail = async () => {
    if (!reg?.id) return;
    setResendingEmail(true);
    setResendFeedback(null);

    try {
      const response = await fetch("/api/events/resend-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: reg.id,
          token: reg.token || undefined,
          email:
            typeof formAnswers["email"] === "string"
              ? formAnswers["email"].trim()
              : undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Could not resend email");
      }

      setResendFeedback("Confirmation email sent! Check your inbox or spam folder.");
    } catch (err: any) {
      setResendFeedback(err?.message || "Failed to resend email right now.");
    } finally {
      setResendingEmail(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!reg?.id || currentStatus !== "confirmed") return;
    setDownloadingPdf(true);
    setResendFeedback(null);

    try {
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://techinika.com";
      const fullQrUrl = ticketUrl ? `${origin}${ticketUrl}` : reg.id;

      await generateTicketReceiptPdf({
        registration: {
          id: reg.id,
          status: currentStatus,
          ticketName,
          amount,
          currency,
          attendeeName:
            typeof formAnswers["full_name"] === "string"
              ? formAnswers["full_name"]
              : "Guest",
          attendeeEmail:
            typeof formAnswers["email"] === "string" ? formAnswers["email"] : "",
        },
        event: event
          ? {
              title: event.title,
              slug: event.slug,
              location: event.location,
              format: event.format,
              dateLabel: event.start_date
                ? safeFormatDate(event.start_date)
                : null,
            }
          : null,
        invoice: registrationResult?.invoiceId
          ? {
              id: registrationResult.invoiceId,
              amount,
              currency,
              status: "paid",
            }
          : null,
        qrPayload: fullQrUrl,
      });
    } catch {
      setResendFeedback("Could not generate your PDF ticket right now.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div>
      <div className="text-center py-4 sm:py-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={32} />
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mb-2">
          {currentStatus === "pending_approval"
            ? "Application Submitted"
            : currentStatus === "pending_payment"
              ? "Complete Ticket Payment"
              : "Registration Confirmed"}
        </h2>

        <p className="text-sm text-slate-600 mb-6 max-w-md mx-auto leading-relaxed">
          {currentStatus === "pending_approval" &&
            "Your registration is under review. You will receive an email once a decision is made."}
          {currentStatus === "pending_payment" &&
            `Your spot is reserved. Complete your payment of ${amount.toLocaleString()} ${currency} right here to unlock your QR ticket pass.`}
          {currentStatus === "confirmed" &&
            (registrationResult?.emailSent === false
              ? "Your registration is confirmed! Use your QR pass below or resend the confirmation email."
              : "Your registration is confirmed! Check-in details have been sent to your email.")}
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
                {reg.id}
              </p>
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-primary shrink-0">
              {currentStatus.replace("_", " ")}
            </span>
          </div>

          <TicketQrCode
            value={qrPayload}
            confirmed={currentStatus === "confirmed"}
            size={148}
          />

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Attendee</span>
              <span className="font-semibold text-slate-900 truncate">
                {formAnswers["full_name"] || "Guest"}
              </span>
            </div>

            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Ticket</span>
              <span className="font-semibold text-slate-900">{ticketName}</span>
            </div>

            {amount > 0 && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Total</span>
                <span className="font-bold text-slate-950 tabular-nums">
                  {amount.toLocaleString()} {currency}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex gap-3 justify-center flex-wrap">
          {currentStatus === "pending_payment" && checkoutUrl && (
            <Link
              href={checkoutUrl}
              className="px-7 py-3 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors inline-flex items-center gap-2 shadow-xs"
            >
              <CreditCard size={16} />
              Pay {amount > 0 ? `${amount.toLocaleString()} ${currency}` : "Now"}
            </Link>
          )}

          {currentStatus === "confirmed" && (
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
                Print Confirmation
              </button>
            </>
          )}

          {currentStatus === "pending_payment" && (
            <button
              type="button"
              onClick={checkPaymentStatus}
              disabled={checkingPayment}
              className="px-5 py-3 bg-slate-100 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={checkingPayment ? "animate-spin" : ""}
              />
              {checkingPayment ? "Checking..." : "Refresh Status"}
            </button>
          )}

          {ticketUrl && (
            <Link
              href={ticketUrl}
              className="px-5 py-3 bg-white border border-slate-200 text-slate-800 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors inline-flex items-center gap-2"
            >
              <ExternalLink size={15} />
              Save Ticket Pass
            </Link>
          )}

          <button
            type="button"
            onClick={handleResendEmail}
            disabled={resendingEmail}
            className="px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Mail size={15} />
            {resendingEmail ? "Sending..." : "Resend Email"}
          </button>

          <Link
            href="/events"
            className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors"
          >
            Back to Events
          </Link>
        </div>

        {resendFeedback && (
          <p className="mt-4 text-xs font-medium text-slate-700">
            {resendFeedback}
          </p>
        )}

        {paymentStatus === "confirmed" && (
          <p className="mt-4 text-emerald-700 font-semibold text-sm">
            Payment verified! Your registration is now confirmed.
          </p>
        )}

        {paymentStatus &&
          paymentStatus !== "confirmed" &&
          paymentStatus !== "error" && (
            <p className="mt-4 text-amber-700 font-medium text-sm">
              Payment is currently {paymentStatus.replace("_", " ")}. Complete payment above or check again in a moment.
            </p>
          )}

        {paymentStatus === "error" && (
          <p className="mt-4 text-red-600 font-medium text-sm">
            Could not check payment status right now. Please try again or contact support@techinika.com.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 pt-6 mt-4 border-t border-slate-100 text-slate-500 text-xs uppercase font-semibold tracking-wider">
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={15} /> Secure Registration
        </div>
        <div className="flex items-center gap-1.5">
          <Zap size={15} /> Instant Pass
        </div>
        <div className="flex items-center gap-1.5">
          <User size={15} /> Support Available
        </div>
      </div>
    </div>
  );
}
