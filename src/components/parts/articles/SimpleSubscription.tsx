import React, { useState } from "react";
import { Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { addSubscriber } from "@/supabase/crud/INSERT/subscribe";
import Link from "next/link";

export default function SimpleSubscription() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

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
      } else {
        setStatus("success");
        setMessage("Subscribed successfully!");
        setEmail("");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
      setMessage("Unexpected error. Please try again.");
    }
  };

  return (
    <section className="my-12 bg-gray-50 border border-gray-200 rounded-2xl p-8 md:p-10">
      <div className="max-w-2xl mx-auto text-center">
        <Mail className="w-8 h-8 text-gray-600 mx-auto mb-4" />

        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
          Stay Updated
        </h2>

        <p className="text-gray-600 mb-6">
          Get the latest tech insights delivered to your inbox. No spam, just
          quality content.
        </p>

        {status === "success" ? (
          <div className="py-4 animate-in fade-in duration-500">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Thank you!
            </h3>
            <p className="text-gray-600 text-sm">{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                className={`flex-1 px-4 py-3 border rounded-xl text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-gray-300 transition-all ${
                  status === "error" ? "border-red-400" : "border-gray-300"
                }`}
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="px-6 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
            </div>

            {status === "error" && (
              <div className="flex items-center gap-2 text-red-600 text-sm justify-center">
                <AlertCircle size={16} />
                {message}
              </div>
            )}

            <p className="text-xs text-gray-500">
              We respect your privacy. You can unsubscribe at any time.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
