"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BugPlay } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

export default function GlobalErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("ErrorHandler");

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4 font-sans">
      <Card className="rounded-3xl shadow-xl w-full max-w-2xl text-center p-8 sm:p-12">
        <CardContent className="flex flex-col items-center justify-center space-y-6">
          <div className="flex items-center justify-center h-24 w-24 rounded-full bg-slate-200 text-slate-800">
            <BugPlay className="h-16 w-16" />
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900 leading-tight tracking-tight">
            {t("Something Went Wrong")}
          </h1>

          <p className="text-lg text-slate-600 max-w-md">
            {t("We are sorry, but an unexpected error has occurred.")}
          </p>

          <p className="text-sm text-slate-500 max-w-md">
            {t("Please try again or contact support if the problem persists.")}
          </p>

          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
            <Button
              variant="outline"
              className="rounded-full px-6 py-3 text-base"
              onClick={() => reset()}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("Try Again")}
            </Button>
            <Link href="/">
              <Button className="rounded-full px-6 py-3 text-base">
                {t("Go to Homepage")}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
