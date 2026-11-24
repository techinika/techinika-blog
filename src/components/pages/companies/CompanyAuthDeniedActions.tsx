"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, LogOut, QrCode } from "lucide-react";
import supabase from "@/supabase/supabase";

export default function CompanyAuthDeniedActions() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSwitchAccount = async () => {
    setSigningOut(true);
    try {
      await Promise.allSettled([
        fetch("/api/events/organizer/session", {
          method: "DELETE",
          headers: { "X-Requested-With": "XMLHttpRequest" },
        }),
        supabase.auth.signOut(),
      ]);
      router.replace("/events/organizer?next=%2Fcompanies%2Fsettings");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
      <button
        type="button"
        onClick={() => void handleSwitchAccount()}
        disabled={signingOut}
        className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
      >
        {signingOut ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <LogOut className="w-4 h-4" />
        )}
        Sign Out &amp; Switch Account
      </button>

      <Link
        href="/events/organizer"
        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-2"
      >
        <QrCode className="w-4 h-4 text-primary" />
        Open Event Scanner
      </Link>

      <Link
        href="/companies"
        className="px-4 py-2.5 rounded-xl text-slate-600 text-sm font-semibold hover:text-slate-900 transition-colors inline-flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        Browse Companies
      </Link>
    </div>
  );
}
