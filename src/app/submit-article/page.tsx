import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import React from "react";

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
