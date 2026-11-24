"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, Ticket, WifiOff } from "lucide-react";
import { getAllOfflineTickets } from "@/lib/offline-tickets";

export default function OfflinePage() {
  const [savedCount, setSavedCount] = useState<number>(0);

  useEffect(() => {
    let active = true;
    getAllOfflineTickets()
      .then((list) => {
        if (active) setSavedCount(list.length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-[75vh] bg-slate-50/60 flex items-center justify-center px-4 py-14">
      <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-5">
          <WifiOff className="w-8 h-8" />
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-700 mb-2">
          No Internet Connection
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mb-3">
          You&apos;re Currently Offline
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-7">
          This page has not been cached for offline viewing yet, but any event
          tickets you registered or opened on this device remain available below.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/events/my-tickets"
            className="px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2"
          >
            <Ticket className="w-4 h-4" />
            View Saved Tickets{savedCount > 0 ? ` (${savedCount})` : ""}
          </Link>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
