"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  Ticket,
  Trash2,
  WifiOff,
} from "lucide-react";
import {
  getAllOfflineTickets,
  removeOfflineTicket,
  type OfflineTicketRecord,
} from "@/lib/offline-tickets";
import { generateTicketReceiptPdf } from "@/lib/ticket-pdf";
import { useOnlineStatus } from "@/components/ui/OfflineIndicator";
import { safeFormatDate } from "@/lib/utils";

export default function MyTicketsPage() {
  const isOnline = useOnlineStatus();
  const [tickets, setTickets] = useState<OfflineTicketRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSavedTickets = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getAllOfflineTickets();
      setTickets(list);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedTickets();
  }, [loadSavedTickets]);

  const handleDownloadPdf = async (ticket: OfflineTicketRecord) => {
    if (ticket.status !== "confirmed") return;
    setDownloadingId(ticket.registrationId);
    setError(null);
    setFeedback(null);

    try {
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://techinika.com";
      const passQrUrl =
        ticket.qrPayload ||
        `${origin}/events/registration/${ticket.registrationId}?token=${ticket.token}`;

      await generateTicketReceiptPdf({
        registration: {
          id: ticket.registrationId,
          status: ticket.status,
          ticketName: ticket.ticketName,
          amount: ticket.amount,
          currency: ticket.currency,
          attendeeName: ticket.attendeeName,
          attendeeEmail: ticket.attendeeEmail,
          createdAt: ticket.createdAt,
        },
        event: ticket.event,
        invoice: ticket.invoice,
        qrPayload: passQrUrl,
      });

      setFeedback("Your PDF ticket pass has been downloaded.");
    } catch {
      setError("Could not generate PDF for this ticket right now.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleRemoveTicket = async (registrationId: string) => {
    await removeOfflineTicket(registrationId);
    setTickets((prev) => prev.filter((t) => t.registrationId !== registrationId));
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Events
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-2">
                <Ticket className="w-4 h-4" /> Offline Ticket Wallet
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                My Saved Event Tickets
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
                Tickets you register for or view on this device are stored locally
                so you can open QR passes and download PDF receipts even without
                internet.
              </p>
            </div>

            {!isOnline && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-amber-500/20 border border-amber-400/40 px-4 py-2 text-xs font-semibold text-amber-200">
                <WifiOff className="w-4 h-4" />
                Viewing offline copies
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {error && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        {feedback && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 font-medium">
            {feedback}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto mb-3" />
            <p className="text-sm text-slate-600 font-medium">
              Loading tickets saved on this device...
            </p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 sm:p-12 text-center shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-950 mb-2">
              No Saved Tickets on This Device
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-6 leading-relaxed">
              When you register for an event or open your registration pass link
              while online, your pass is saved here automatically for offline
              check-in and PDF download.
            </p>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Explore Upcoming Events
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => {
              const isConfirmed = ticket.status === "confirmed";
              const passHref = ticket.token
                ? `/events/registration/${ticket.registrationId}?token=${encodeURIComponent(ticket.token)}`
                : `/events/registration/${ticket.registrationId}`;

              return (
                <article
                  key={ticket.registrationId}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                          isConfirmed
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {isConfirmed ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {ticket.status.replace("_", " ")}
                      </span>

                      <span className="text-xs font-medium text-slate-500">
                        {ticket.ticketName}
                      </span>

                      <span className="text-xs font-mono text-slate-400">
                        #{ticket.registrationId.slice(0, 8)}
                      </span>
                    </div>

                    <h2 className="text-xl font-extrabold text-slate-950 truncate">
                      {ticket.event?.title || "Techinika Event Pass"}
                    </h2>

                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600">
                      {ticket.event?.dateLabel && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-primary" />
                          {ticket.event.dateLabel}
                        </span>
                      )}
                      {ticket.event?.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-primary" />
                          {ticket.event.location}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500">
                      Attendee:{" "}
                      <span className="font-semibold text-slate-800">
                        {ticket.attendeeName}
                      </span>{" "}
                      · Synced{" "}
                      {safeFormatDate(ticket.savedAt, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {isConfirmed && (
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(ticket)}
                        disabled={downloadingId === ticket.registrationId}
                        className="px-4 py-2.5 bg-primary text-white rounded-xl font-semibold text-xs sm:text-sm hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                      >
                        {downloadingId === ticket.registrationId ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                        {downloadingId === ticket.registrationId
                          ? "Generating..."
                          : "Download PDF"}
                      </button>
                    )}

                    <Link
                      href={passHref}
                      className="px-4 py-2.5 bg-slate-950 text-white rounded-xl font-semibold text-xs sm:text-sm hover:bg-slate-800 transition-colors inline-flex items-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View QR Pass
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleRemoveTicket(ticket.registrationId)}
                      aria-label={`Remove saved ticket for ${ticket.event?.title || "event"}`}
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
