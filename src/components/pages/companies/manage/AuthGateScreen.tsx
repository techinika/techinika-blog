"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";

interface AuthGateScreenProps {
  loginUrl: string;
  onRetryStatus: () => void;
  checking: boolean;
  errorMessage?: string | null;
}

export default function AuthGateScreen({
  loginUrl,
  onRetryStatus,
  checking,
  errorMessage,
}: AuthGateScreenProps) {
  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 flex items-center justify-center px-4 py-14">
      <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-950 px-7 py-8 text-white">
          <Link
            href="/companies"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Companies Directory
          </Link>
          <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-2">
            <ShieldCheck className="w-4 h-4" /> Company Management Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Sign in with Techinika Auth
          </h1>
          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            Company accounts are authenticated centrally via Techinika Auth. Sign
            in or create your account there, then return here to claim and manage
            your company, events, and opportunities.
          </p>
        </div>

        <div className="p-7 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed"
            >
              {errorMessage}
            </div>
          )}

          <div className="space-y-3">
            <a
              href={loginUrl}
              className="w-full py-3 px-5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Continue to auth.techinika.com</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onRetryStatus}
              disabled={checking}
              className="w-full py-2.5 px-5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${checking ? "animate-spin" : ""}`}
              />
              <span>
                {checking ? "Checking Session..." : "I Signed In — Check Status"}
              </span>
            </button>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-4">
            Access is restricted to authenticated company owners and authorized
            team members. Each account can only view and manage its claimed
            company.
          </p>
        </div>
      </div>
    </div>
  );
}
