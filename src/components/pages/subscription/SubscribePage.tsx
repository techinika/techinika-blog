"use client";

import React, { useState } from "react";
import {
  Mail,
  CheckCircle,
  Bell,
  Shield,
  Zap,
  Loader2,
  ArrowRight,
  User,
} from "lucide-react";
import { subscribeToNewsletter } from "@/lib/newsletter";

export default function SubscribePage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  type Status = "idle" | "loading" | "success" | "error";

  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");
    setMessage("");

    const result = await subscribeToNewsletter(email, name.trim() || undefined);

    if (result.success) {
      setMessage(result.message);
      setStatus("success");
    } else {
      setMessage(result.message);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center border border-slate-100">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">You're in!</h1>
          <p className="text-slate-600 mb-8">
            {message || "Thanks for joining the Techinika community."}
          </p>
          <button
            onClick={() => (window.location.href = "https://techinika.com")}
            className="w-full py-4 bg-primary hover:bg-primary/80 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-200"
          >
            Explore Techinika
          </button>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center border border-slate-100">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">
            Subscription Failed
          </h1>
          <p className="text-slate-600 mb-6">{message}</p>
          <button
            onClick={() => setStatus("idle")}
            className="w-full py-4 bg-primary hover:bg-primary/80 text-white font-bold rounded-xl transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-blue-100">
      <main className="max-w-6xl mx-auto px-6 py-12 md:py-20 flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1 space-y-8">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-primary px-4 py-2 rounded-full text-sm font-bold">
            <Bell size={16} />
            JOIN 5,000+ TECH ENTHUSIASTS
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-tight">
            Master the future of{" "}
            <span className="text-primary underline decoration-blue-200">
              Technology
            </span>
            .
          </h1>

          <p className="text-xl text-slate-600 leading-relaxed max-w-xl">
            Get curated tech news, insights, deep-dives into emerging software,
            and industry news delivered straight to your inbox every Tuesday.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-white p-1 rounded shadow-sm">
                <Shield className="text-primary w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">No Spam</h3>
                <p className="text-sm text-slate-500">
                  Only the highest quality content.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-white p-1 rounded shadow-sm">
                <Zap className="text-primary w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Actionable</h3>
                <p className="text-sm text-slate-500">
                  Practical tips you can use today.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md">
          <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 relative">
            <div className="absolute -top-4 -right-4 w-12 h-12 bg-blue-100 rounded-full -z-10" />
            <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-blue-50 rounded-full -z-10" />

            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Join the Techinika Digest
            </h2>

            <form onSubmit={handleSubscribe} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    disabled={status === "loading"}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-xl outline-none transition-all text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                  Name <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Your name"
                    value={name}
                    disabled={status === "loading"}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent focus:border-primary focus:bg-white rounded-xl outline-none transition-all text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={status === "loading"}
                className="group w-full py-4 bg-primary hover:bg-primary disabled:bg-primary/50 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
              >
                {status === "loading" ? (
                  <Loader2 className="animate-spin w-5 h-5" />
                ) : (
                  <>
                    Subscribe Now
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-slate-400 mt-6 leading-relaxed">
              By subscribing, you agree to our Terms of Service and Privacy
              Policy. Unsubscribe at any time with one click.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
