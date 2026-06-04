"use client";

import React, { useState } from "react";
import { Lightbulb } from "lucide-react";
import { addSubscriber } from "@/supabase/crud/INSERT/subscribe";

export default function DidYouKnowSubscribe() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: any) => {
    e.preventDefault();
    if (!email) {
      setMessage("Please enter a valid email address.");
      return;
    }

    try {
      setSubscribing(true);

      const result: any = await addSubscriber(email.trim().toLowerCase());

      if (result.error) {
        setMessage("Something went wrong. Please try again.");
      } else if (result.message) {
        setMessage(result.message);
        setEmail("");
      } else {
        setMessage("Subscribed successfully!");
        setEmail("");
      }
    } catch (err) {
      console.error(err);
      setMessage("Unexpected error. Please try again.");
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
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 placeholder:text-blue-200 text-white outline-none focus:bg-white/20"
        />
        {message && (
          <p className="text-white text-center p-2">{message}</p>
        )}
        <button
          onClick={handleSubscribe}
          className="w-full py-2 mt-1 bg-white text-primary rounded-lg font-bold text-sm"
        >
          {subscribing ? "Subscribing..." : "Subscribe"}
        </button>
      </div>
      <Lightbulb
        size={120}
        className="absolute -bottom-10 -right-10 text-white/10 rotate-12"
      />
    </div>
  );
}
