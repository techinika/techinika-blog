"use client";

import React, { useState } from "react";
import { Lightbulb } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/newsletter";

export default function DidYouKnowSubscribe() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage("Please enter a valid email address.");
      return;
    }

    try {
      setSubscribing(true);

      const result = await subscribeToNewsletter(
        email.trim(),
        name.trim() || undefined,
      );

      if (result.success) {
        setMessage(result.message);
        setEmail("");
        setName("");
      } else {
        setMessage(result.message);
      }
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="bg-primary rounded-3xl p-6 text-white overflow-hidden relative">
      <div className="relative z-10">
        <h3 className="text-xl font-bold mb-2">Knowledge in your inbox</h3>
        <p className="text-blue-100 text-sm mb-4">
          Get weekly doses of tech history and future trends.
        </p>
        <form onSubmit={handleSubscribe} className="space-y-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            disabled={subscribing}
            className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 placeholder:text-blue-200 text-white outline-none focus:bg-white/20"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            disabled={subscribing}
            className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 placeholder:text-blue-200 text-white outline-none focus:bg-white/20"
          />
          {message && (
            <p className="text-white text-center p-2 text-sm">{message}</p>
          )}
          <button
            type="submit"
            disabled={subscribing}
            className="w-full py-2 mt-1 bg-white text-primary rounded-lg font-bold text-sm disabled:opacity-60"
          >
            {subscribing ? "Subscribing..." : "Subscribe"}
          </button>
        </form>
      </div>
      <Lightbulb
        size={120}
        className="absolute -bottom-10 -right-10 text-white/10 rotate-12"
      />
    </div>
  );
}
