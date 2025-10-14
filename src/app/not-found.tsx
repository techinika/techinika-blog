"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export default function NotFoundPage() {
    const t = useTranslations("ErrorHandler");
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      <main className="flex-grow flex items-center justify-center py-12">
        <div className="text-center max-w-xl px-4">
          <div className="mb-8">
            <svg
              className="mx-auto h-48 w-48 text-primary"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
            </svg>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-4">
            404
          </h1>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
            {t("Page Not Found")}
          </h2>
          <p className="text-gray-600 mb-8 max-w-sm mx-auto">
            {t("Sorry, we cannot find the page you are looking for. It might have been moved or removed.")}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/" passHref legacyBehavior>
              <Button size="lg" className="w-full sm:w-auto">
                {t("Go to Homepage")}
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
