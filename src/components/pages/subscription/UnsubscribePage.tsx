"use client";

import React, { useState, useEffect } from "react";
import {
  Mail,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

export default function UnsubscribePage() {
  type Status = "confirm" | "error";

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

  const listmonkUrl = process.env.NEXT_PUBLIC_LISTMONK_URL || "https://newsletter.techinika.com";

  const handleUnsubscribe = () => {
    window.location.href = `${listmonkUrl}/subscription/management`;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="h-2 bg-primary w-full" />

        <div className="p-8 text-center">
          {status === "confirm" && (
            <div className="py-6">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-yellow-600" />
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-3">
                Unsubscribe
              </h1>

              <p className="text-slate-600 mb-6 leading-relaxed">
                You will be taken to our mailing list management page where you
                can confirm your unsubscribe request.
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
                  Continue to Manage Subscription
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

          {status === "error" && (
            <div className="py-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                Missing Information
              </h1>
              <p className="text-slate-600 mb-8 leading-relaxed">
                No email address was provided. Please click the unsubscribe link
                in your email to manage your subscription.
              </p>

              <a
                href="https://techinika.com"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg transition-colors"
              >
                <ArrowLeft size={18} />
                Back to Techinika
              </a>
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
