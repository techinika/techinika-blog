"use client";

import React, { useState, useEffect } from "react";
import {
  Mail,
  CheckCircle,
  AlertTriangle,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { unsubscribeUser } from "@/supabase/crud/INSERT/subscribe";

export default function UnsubscribePage() {
  type Status = "confirm" | "loading" | "success" | "error";

  const [status, setStatus] = useState<Status>("confirm");
  const [email, setEmail] = useState("");
  const searchParams = useSearchParams();
  const emailAddress = searchParams.get("email");

  useEffect(() => {
    if (emailAddress) {
      setEmail(emailAddress);
    } else {
      setStatus("error");
    }
  }, [emailAddress]);

  const handleUnsubscribe = async () => {
    if (!email) {
      setStatus("error");
      return;
    }

    try {
      setStatus("loading");

      const result = await unsubscribeUser(email);

      if (result.success) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="h-2 bg-primary w-full" />

        <div className="p-8 text-center">
          {status === "loading" && (
            <div className="py-10 flex flex-col items-center">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
              <h1 className="text-xl font-bold text-slate-800">
                Processing request...
              </h1>
              <p className="text-slate-500 mt-2">
                Updating your email preferences
              </p>
            </div>
          )}

          {status === "confirm" && (
            <div className="py-6">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-yellow-600" />
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-3">
                Confirm Unsubscribe
              </h1>

              <p className="text-slate-600 mb-6 leading-relaxed">
                Are you sure you want to unsubscribe from the{" "}
                <strong>Techinika Daily Digest</strong>?
                {email && (
                  <span className="block mt-2 font-medium text-slate-800">
                    ({email})
                  </span>
                )}
              </p>

              <div className="space-y-3">
                <button
                  onClick={handleUnsubscribe}
                  className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Yes, Unsubscribe Me
                </button>

                <a
                  href="https://techinika.com"
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg transition-colors"
                >
                  <ArrowLeft size={18} />
                  No, Take Me Back
                </a>
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="py-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                Unsubscribed
              </h1>
              <p className="text-slate-600 mb-8 leading-relaxed">
                You've been successfully removed from the{" "}
                <strong>Techinika Daily Digest</strong>.
                {email && (
                  <span className="block mt-1 font-medium">({email})</span>
                )}
              </p>

              <div className="space-y-3">
                <a
                  href="https://techinika.com"
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-primary hover:bg-primary/80 text-white font-semibold rounded-lg transition-colors"
                >
                  <ArrowLeft size={18} />
                  Back to Techinika
                </a>
                <p className="text-xs text-slate-400">
                  Changed your mind?{" "}
                  <a href="/subscribe" className="text-primary hover:underline">
                    Resubscribe here
                  </a>
                  .
                </p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="py-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                Invalid Link
              </h1>
              <p className="text-slate-600 mb-8 leading-relaxed">
                We couldn't process your request. The link might be expired or
                broken. Please try clicking the link in your email again or
                contact support.
              </p>

              <button
                onClick={() => window.location.reload()}
                className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex items-center justify-center gap-2">
          <Mail className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
            Techinika Support
          </span>
        </div>
      </div>
    </div>
  );
}
