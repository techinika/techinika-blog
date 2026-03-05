import React, { useState } from "react";
import {
  Mail,
  CheckCircle2,
  Sparkles,
  Send,
  Bell,
  ShieldCheck,
  AlertCircle,
  X,
  Check,
} from "lucide-react";
import { addSubscriber } from "@/supabase/crud/INSERT/subscribe";

export default function SubscriptionSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // 'idle' | 'loading' | 'success' | 'error'
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(true);

  const handleSubscribe = async (e: any) => {
    e.preventDefault();
    if (status === "loading") return;

    if (!email) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const result: any = await addSubscriber(email.trim().toLowerCase());

      if (result?.error) {
        setStatus("error");
        setMessage("Something went wrong. Please try again.");
      } else if (result.message) {
        setStatus("success");
        setMessage(result.message);
        setEmail("");
        setTimeout(() => setOpen(false), 4000);
      } else {
        setStatus("success");
        setMessage("Subscribed successfully!");
        setEmail("");
        setTimeout(() => setOpen(false), 4000);
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
      setMessage("Unexpected error. Please try again.");
    }
  };

  if (!open) return null;

  const benefits = [
    "Weekly deep-dives into industry trends",
    "Exclusive early access to new features",
    "Zero spam, strictly high-signal content",
  ];

  return (
    <section className="my-16 relative overflow-hidden rounded-[3rem] bg-slate-800 text-white shadow-2xl transition-all duration-500">
      {/* Decorative background effects */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-primary/30 rounded-full blur-[50px]" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-80 h-80 bg-primary/30 rounded-full blur-[50px]" />

      <div className="relative z-10 p-8 md:p-14 flex flex-col lg:flex-row items-center gap-12">
        {/* Content Side */}
        <div className="flex-1 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-blue-300 text-sm font-semibold">
            <Bell
              size={16}
              className={
                status === "loading" ? "animate-pulse" : "animate-bounce"
              }
            />
            Join 12,000+ Readers
          </div>

          <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
            The insights you need, <br />
            <span className="bg-clip-text bg-gradient-to-r text-primary">
              delivered weekly.
            </span>
          </h2>

          <ul className="space-y-4 pt-2">
            {benefits.map((benefit, i) => (
              <li key={i} className="flex items-start gap-3 group">
                <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-primary/80 flex items-center justify-center transition-colors">
                  <Check size={12} className="text-blue-400" />
                </div>
                <span className="text-gray-400 group-hover:text-gray-200 transition-colors font-medium">
                  {benefit}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Side */}
        <div className="w-full lg:w-[450px]">
          <div
            className={`bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-inner transition-all duration-300 ${status === "error" ? "ring-2 ring-red-500/50" : ""}`}
          >
            {status === "success" ? (
              <div className="py-6 text-center animate-in fade-in zoom-in duration-500">
                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/50">
                  <CheckCircle2 size={32} className="text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Success!</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {message}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-4">
                <div className="relative group">
                  <Mail
                    className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${status === "error" ? "text-red-400" : "text-gray-500 group-focus-within:text-blue-400"}`}
                    size={20}
                  />
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") setStatus("idle");
                    }}
                    className={`w-full bg-black/40 border rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-gray-500 focus:outline-none transition-all ${
                      status === "error"
                        ? "border-red-500/50 focus:ring-2 focus:ring-red-500/20"
                        : "border-white/10 focus:ring-2 focus:ring-blue-500/50"
                    }`}
                  />
                </div>

                {status === "error" && (
                  <div className="flex items-center gap-2 text-red-400 text-sm font-medium bg-red-500/10 p-3 rounded-xl border border-red-500/20 animate-in slide-in-from-top-2">
                    <AlertCircle size={16} />
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full bg-primary hover:scale-105 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group"
                >
                  {status === "loading" ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Secure My Spot
                      <Send
                        size={18}
                        className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                      />
                    </>
                  )}
                </button>

                <div className="pt-2 flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                  <ShieldCheck size={12} className="text-blue-400" />
                  Bank-level Privacy Protection
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Manual close button if they don't want to subscribe */}
      <button
        onClick={() => setOpen(false)}
        className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white transition-colors"
        aria-label="Close"
      >
        <X size={20} />
      </button>
    </section>
  );
}
