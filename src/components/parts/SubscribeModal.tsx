"use client";

import React, { JSX, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SubscriptionCTA } from "./SubscriptionCTA";
import { Button } from "../ui/button";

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

const COOKIE_NAME = "techinika_subscribe_modal";

export default function SubscribeModal(): JSX.Element | null {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (getCookie(COOKIE_NAME)) return;

    const onFirstScroll = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      timerRef.current = window.setTimeout(() => {
        setOpen(true);
      }, 10000);
    };

    window.addEventListener("scroll", onFirstScroll, { passive: true });
    window.addEventListener("wheel", onFirstScroll, { passive: true });
    window.addEventListener("touchstart", onFirstScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onFirstScroll);
      window.removeEventListener("wheel", onFirstScroll);
      window.removeEventListener("touchstart", onFirstScroll);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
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

  if (!open) return null;

  return createPortal(
    <div style={backdropStyle}>
      <div className="bg-white shadow p-5 rounded-md">
        <div className="flex flex-col gap-2">
          <SubscriptionCTA />
          <Button onClick={handleDismiss} variant="link">
            Close
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
