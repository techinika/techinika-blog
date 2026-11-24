"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const subscribeNoop = () => () => {};

function getIsStandaloneSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone)
  );
}

function getIsIOSSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
}

function getDismissedSnapshot(): boolean {
  try {
    if (typeof window === "undefined") return true;
    return Boolean(window.localStorage.getItem("pwa-install-dismissed"));
  } catch {
    return false;
  }
}

export function PWAInstallPrompt() {
  const isStandalone = useSyncExternalStore(
    subscribeNoop,
    getIsStandaloneSnapshot,
    () => false,
  );
  const isIOS = useSyncExternalStore(
    subscribeNoop,
    getIsIOSSnapshot,
    () => false,
  );
  const initiallyDismissed = useSyncExternalStore(
    subscribeNoop,
    getDismissedSnapshot,
    () => true,
  );

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setInstalledNow(true);
    }

    setDeferredPrompt(null);
    setPromptDismissed(true);
  };

  const handleDismiss = () => {
    try {
      window.localStorage.setItem("pwa-install-dismissed", "true");
    } catch {
      // Ignore storage failures
    }
    setPromptDismissed(true);
  };

  if (isStandalone || installedNow || initiallyDismissed || promptDismissed) {
    return null;
  }

  if (!deferredPrompt && !isIOS) {
    return null;
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 md:bottom-4 md:left-auto md:right-4 md:w-96 bg-white border border-gray-200 rounded-xl shadow-xl p-4 z-50">
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-2.5 right-2.5 text-gray-400 hover:text-gray-600"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 p-2 rounded-lg shrink-0">
          {isIOS && !deferredPrompt ? (
            <Share className="h-5 w-5 text-primary" />
          ) : (
            <Download className="h-5 w-5 text-primary" />
          )}
        </div>
        <div className="flex-1 pr-4">
          <h3 className="font-semibold text-gray-900">Install Techinika App</h3>
          {deferredPrompt ? (
            <>
              <p className="text-sm text-gray-600 mt-1">
                Install the app to access your event QR passes, PDF tickets, and
                articles offline.
              </p>
              <div className="mt-3 flex gap-2">
                <Button onClick={handleInstall} size="sm">
                  Install
                </Button>
                <Button variant="outline" size="sm" onClick={handleDismiss}>
                  Not now
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600 mt-1">
                Tap <strong>Share</strong> in Safari, then choose{" "}
                <strong>Add to Home Screen</strong> to keep your event tickets
                available offline.
              </p>
              <div className="mt-3">
                <Button variant="outline" size="sm" onClick={handleDismiss}>
                  Got it
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}