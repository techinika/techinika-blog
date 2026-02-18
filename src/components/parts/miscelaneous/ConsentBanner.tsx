"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { useEffect, useState } from "react";
import { getCookie, setCookie } from "cookies-next";
import { Button } from "@/components/ui/button";

export const COOKIE_KEY = "techinika_cookie_consent";

export const CookieConsentBanner = () => {
  const [showConsentBanner, setShowConsentBanner] = useState(false);

  useEffect(() => {
    const consent = getCookie(COOKIE_KEY);
    if (consent !== "accepted" && consent !== "rejected") {
      setShowConsentBanner(true);
    }
  }, []);

  const handleAccept = () => {
    setCookie(COOKIE_KEY, "accepted");
    setShowConsentBanner(false);
  };

  const handleReject = () => {
    setCookie(COOKIE_KEY, "rejected");
    setShowConsentBanner(false);
  };

  if (!showConsentBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-gray-900 text-white shadow-2xl transition-transform duration-300 ease-out animate-slide-up">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center">
          <Info className="w-5 h-5 text-primary mr-3 hidden sm:block flex-shrink-0" />
          <p className="text-sm md:text-base leading-relaxed">
            We use cookies to improve your experience and analyze site traffic.
            By clicking {`"Accept All"`}, you consent to our use of cookies.
            <Link
              href="/privacy"
              target="_blank"
              className="text-primary underline ml-1 whitespace-nowrap"
            >
              Read more.
            </Link>
          </p>
        </div>

        <div className="flex space-x-3 w-full md:w-auto flex-shrink-0 flex-wrap gap-2">
          <Button
            onClick={handleReject}
            variant="ghost"
            className="w-full text-sm bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
          >
            Reject
          </Button>
          <Button
            onClick={handleAccept}
            className="w-full text-sm bg-primary hover:bg-primary text-white shadow-none"
          >
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};
