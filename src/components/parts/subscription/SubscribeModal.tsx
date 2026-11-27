"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mail } from "lucide-react";
import { subscribeToNewsletter } from "@/lib/newsletter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const COOKIE_NAME = "techinika_subscribe_modal";

const setCookie = (name: string, value: string, days: number) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie =
    `${encodeURIComponent(name)}=${encodeURIComponent(value)};` +
    `expires=${expires.toUTCString()};path=/;SameSite=Lax`;
};

const getCookie = (name: string) => {
  const dc = document.cookie;
  const prefix = `${encodeURIComponent(name)}=`;
  const start = dc.indexOf(prefix);
  if (start === -1) return null;
  let end = dc.indexOf(";", start);
  if (end === -1) end = dc.length;
  return decodeURIComponent(dc.substring(start + prefix.length, end));
};

const backdropStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(10, 12, 20, 0.45)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1100,
  paddingTop: "6vh",
};

export default function SubscribeModal() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  // Show modal on first scroll if cookie not set
  useEffect(() => {
    if (getCookie(COOKIE_NAME)) return;

    const onFirstInteraction = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      timerRef.current = window.setTimeout(() => setOpen(true), 8000);
    };

    window.addEventListener("scroll", onFirstInteraction, { passive: true });
    window.addEventListener("wheel", onFirstInteraction, { passive: true });
    window.addEventListener("touchstart", onFirstInteraction, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onFirstInteraction);
      window.removeEventListener("wheel", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const handleDismiss = () => {
    setCookie(COOKIE_NAME, "dismissed", 1);
    setOpen(false);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    if (!email) {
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
      setTimeout(() => setOpen(false), 4000);
    } else {
      setStatus("error");
      setMessage(result.message);
    }
  };

  if (!open) return null;

  return createPortal(
    <div style={backdropStyle}>
      <div className="bg-white shadow-lg rounded-md p-6 w-full max-w-md relative">
        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 font-bold text-xl"
        >
          ×
        </button>

        <div className="text-center flex flex-col gap-4">
          <Mail className="h-10 w-10 mx-auto text-primary" />
          <h3 className="text-2xl font-bold">Subscribe to Our Newsletter</h3>
          <p className="text-gray-600">
            Get the latest tech news, startup updates, and insights delivered to
            your inbox.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="flex flex-col gap-2.5 mt-4"
          >
            <Input
              type="text"
              placeholder="Your name (optional)"
              className="w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={status === "loading" || status === "success"}
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                type="email"
                required
                placeholder="Enter your email"
                className="w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === "loading" || status === "success"}
              />
              <Button
                type="submit"
                disabled={status === "loading" || status === "success"}
              >
                {status === "loading" ? "Subscribing..." : "Subscribe"}
              </Button>
            </div>
          </form>

          {message && (
            <div
              className={`mt-4 text-sm font-semibold ${
                status === "success" ? "text-green-600" : "text-red-600"
              }`}
            >
              {message}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
