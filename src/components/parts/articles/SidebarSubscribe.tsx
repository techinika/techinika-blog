"use client";

import React, { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/newsletter";

export default function SidebarSubscribe() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    if (!email) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setStatus("loading");
    setMessage("");
    const result = await subscribeToNewsletter(email.trim(), name.trim() || undefined);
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
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900">
        <Mail className="size-4 text-primary" />
        Get the Techinika digest
      </h3>
      <p className="mt-1 text-sm text-gray-600">
        Daily tech news, events and opportunities from Rwanda in your inbox.
      </p>

      {status === "success" ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-green-700">
          <CheckCircle2 className="size-4" /> {message}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 space-y-2">
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-primary focus:outline-none"
          />
          {status === "error" && (
            <p className="text-xs font-semibold text-red-600">{message}</p>
          )}
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {status === "loading" ? "Subscribing..." : "Subscribe free"}
          </button>
        </form>
      )}
    </div>
  );
}
