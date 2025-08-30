import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import React from "react";

export const metadata: Metadata = {
  title: "Submit an Article - Coming Soon",
  description:
    "We're excited to announce that you will soon be able to submit your own articles to our platform. Stay tuned for our new feature release!",
  robots: {
    index: false,
    follow: false,
    nosnippet: true,
  },
  openGraph: {
    title: "Article Submission - Coming Soon",
    description:
      "Submit your own articles to our platform. The feature is coming soon!",
    url: "https://your-website.com/articles/new",
    siteName: "Your Website Name",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Article Submission - Coming Soon",
    description:
      "Submit your own articles to our platform. The feature is coming soon!",
  },
};

function page() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
      <Card className="rounded-3xl shadow-xl w-full max-w-2xl text-center p-3 sm:p-12">
        <CardContent className="flex flex-col items-center justify-center space-y-6">
          <div className="flex items-center justify-center h-24 w-24 rounded-full bg-slate-200 text-slate-800">
            <Sparkles className="h-16 w-16" />
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900 leading-tight tracking-tight">
            Article Submission Coming Soon
          </h1>

          <p className="text-lg text-slate-600 max-w-md">
            We are working hard to build a new feature that will allow you to
            submit your own articles directly.
          </p>

          <p className="text-lg text-slate-600 max-w-md">
            Stay tuned for updates!
          </p>

          <Link href="/">
            <Button
              variant="outline"
              className="mt-4 rounded-full px-6 py-3 text-base"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back to Homepage
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default page;
