import React, { useState } from "react";
import { Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/newsletter";

export default function SimpleSubscription() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "loading") return;

    if (!email.trim()) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    const result = await subscribeToNewsletter(
      email.trim(),
      name.trim() || undefined,
    );

    if (result.success) {
      setStatus("success");
      setMessage(result.message);
      setEmail("");
      setName("");
    } else {
      setStatus("error");
      setMessage(result.message);
    }
  };

  return (
    <section className="my-14 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-10">
      <div className="max-w-xl mx-auto text-center">
        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-4 text-primary">
          <Mail className="w-5 h-5" />
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mb-2.5">
          Stay Updated
        </h2>

        <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
          Get the latest tech stories and ecosystem updates delivered straight to
          your inbox. No spam, just quality reporting.
        </p>

        {status === "success" ? (
          <div className="py-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2.5" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Thank you!
            </h3>
            <p className="text-slate-600 text-sm">{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                disabled={status === "loading"}
                onChange={(e) => setName(e.target.value)}
                className="sm:w-44 px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              />
              <input
                type="email"
                required
                placeholder="Enter your email"
                value={email}
                disabled={status === "loading"}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                className={`flex-1 px-4 py-3 bg-white border rounded-xl text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition ${
                  status === "error" ? "border-red-400" : "border-slate-300"
                }`}
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="px-6 py-3 bg-slate-950 text-white text-sm sm:text-base font-semibold rounded-xl hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
            </div>

            {status === "error" && (
              <div className="flex items-center gap-2 text-red-600 text-sm justify-center">
                <AlertCircle size={15} />
                <span>{message}</span>
              </div>
            )}

            <p className="text-xs text-slate-500">
              We respect your privacy. Unsubscribe anytime.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
