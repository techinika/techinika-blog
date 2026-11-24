"use client";

import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getCookie, setCookie } from "cookies-next";
import { Button } from "@/components/ui/button";

export const COOKIE_KEY = "techinika_cookie_consent";
export const COOKIE_PREFERENCES_KEY = "techinika_cookie_preferences";

interface CookiePreferences {
  analytics: boolean;
  marketing: boolean;
}

const subscribeNoop = () => () => {};

function hasConsentCookieSnapshot(): boolean {
  try {
    return Boolean(getCookie(COOKIE_KEY));
  } catch {
    return true;
  }
}

export const CookieConsentBanner = () => {
  const hasConsent = useSyncExternalStore(
    subscribeNoop,
    hasConsentCookieSnapshot,
    () => true,
  );
  const [openOverride, setOpenOverride] = useState<boolean | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    analytics: false,
    marketing: false,
  });

  const isOpen = openOverride !== null ? openOverride : !hasConsent;

  useEffect(() => {
    if (isOpen && !showSettings) {
      document.body.classList.add("pt-[44px]", "md:pt-0");
    } else {
      document.body.classList.remove("pt-[44px]", "md:pt-0");
    }
    return () => {
      document.body.classList.remove("pt-[44px]", "md:pt-0");
    };
  }, [isOpen, showSettings]);

  const handleAcceptAll = () => {
    setCookie(COOKIE_KEY, "accepted", { maxAge: 365 * 24 * 60 * 60 });
    setCookie(
      COOKIE_PREFERENCES_KEY,
      JSON.stringify({ analytics: true, marketing: true }),
      { maxAge: 365 * 24 * 60 * 60 },
    );
    setOpenOverride(false);
    setShowSettings(false);
  };

  const handleRejectAll = () => {
    setCookie(COOKIE_KEY, "rejected", { maxAge: 365 * 24 * 60 * 60 });
    setCookie(
      COOKIE_PREFERENCES_KEY,
      JSON.stringify({ analytics: false, marketing: false }),
      { maxAge: 365 * 24 * 60 * 60 },
    );
    setOpenOverride(false);
    setShowSettings(false);
  };

  const handleSavePreferences = () => {
    setCookie(COOKIE_KEY, "custom", { maxAge: 365 * 24 * 60 * 60 });
    setCookie(COOKIE_PREFERENCES_KEY, JSON.stringify(preferences), {
      maxAge: 365 * 24 * 60 * 60,
    });
    setOpenOverride(false);
    setShowSettings(false);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpenOverride(true);
          setShowSettings(true);
        }}
        className="fixed bottom-20 right-4 z-30 p-3 bg-gray-900 text-white rounded-full shadow-2xl hover:bg-gray-800 transition-colors md:bottom-4 md:right-4 md:z-50"
        aria-label="Cookie Settings"
      >
        <Cookie className="h-5 w-5" />
      </button>
    );
  }

  if (showSettings) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-100 bg-white border-b border-gray-200 shadow-2xl md:z-50 md:top-auto md:bottom-0">
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-start gap-4">
            <Cookie className="h-6 w-6 text-primary mt-1 shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Cookie Preferences</h3>
                <button
                  type="button"
                  aria-label="Close cookie preferences"
                  onClick={() => {
                    setOpenOverride(false);
                    setShowSettings(false);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Necessary Cookies</p>
                    <p className="text-sm text-gray-500">
                      Required for the website to function
                    </p>
                  </div>
                  <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                    Always On
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Analytics Cookies</p>
                    <p className="text-sm text-gray-500">
                      Help us understand how visitors interact
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.analytics}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          analytics: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:inset-s-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">Marketing Cookies</p>
                    <p className="text-sm text-gray-500">
                      Used for personalized advertisements
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.marketing}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          marketing: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:inset-s-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button onClick={handleAcceptAll} className="flex-1">
                  Accept All
                </Button>
                <Button
                  onClick={handleRejectAll}
                  variant="outline"
                  className="flex-1"
                >
                  Reject All
                </Button>
                <Button
                  onClick={handleSavePreferences}
                  variant="secondary"
                  className="flex-1"
                >
                  Save Preferences
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-100 bg-gray-900 text-white shadow-2xl md:z-50 md:top-auto md:bottom-0">
      <div className="max-w-7xl mx-auto p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center">
          <Cookie className="h-5 w-5 text-primary mr-3 hidden sm:block shrink-0" />
          <p className="text-sm md:text-base leading-relaxed text-center sm:text-left">
            We use cookies to improve your experience and analyze site traffic.
            <Link
              href="/privacy"
              className="text-primary underline ml-1 whitespace-nowrap"
            >
              Read our Privacy Policy
            </Link>
          </p>
        </div>

        <div className="flex space-x-3 shrink-0">
          <Button
            onClick={() => setShowSettings(true)}
            variant="ghost"
            className="text-sm text-gray-300 hover:text-white hover:bg-gray-800"
          >
            Customize
          </Button>
          <Button
            onClick={handleRejectAll}
            variant="ghost"
            className="text-sm bg-gray-700 hover:bg-gray-600 text-white border border-gray-600"
          >
            Reject
          </Button>
          <Button
            onClick={handleAcceptAll}
            className="text-sm bg-primary hover:bg-primary/90 text-white"
          >
            Accept All
          </Button>
        </div>
      </div>
    </div>
  );
};
