import { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { RefreshButton } from "@/components/parts/status/RefreshButton";
import { checkPlatformHealth, ServiceStatus } from "@/lib/health";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Platform Status | Techinika",
  description:
    "Check the current health and status of Techinika platform services",
  alternates: {
    canonical: "https://techinika.com/status",
  },
  openGraph: {
    title: "Platform Status | Techinika",
    description:
      "Check the current health and status of Techinika platform services",
    url: "https://techinika.com/status",
    type: "website",
  },
};

function StatusBadge({ status }: { status: string }) {
  if (status === "healthy" || status === "ok") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
        <CheckCircle className="h-4 w-4" /> Operational
      </span>
    );
  }
  if (status === "degraded") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm font-medium">
        <AlertTriangle className="h-4 w-4" /> Degraded
      </span>
    );
  }
  if (status === "configured") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium">
        <CheckCircle className="h-4 w-4" /> Configured
      </span>
    );
  }
  if (status === "unconfigured") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-medium">
        <AlertTriangle className="h-4 w-4" /> Not Configured
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm font-medium">
      <XCircle className="h-4 w-4" /> Unavailable
    </span>
  );
}

function ServiceCard({ name, data }: { name: string; data: ServiceStatus }) {
  const displayName =
    {
      database: "Database",
      storage: "Storage",
      ai: "AI Services",
    }[name] || name;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{displayName}</h3>
        <StatusBadge status={data.status} />
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Status</span>
          <span className="font-medium capitalize">{data.status}</span>
        </div>
        {data.latency && (
          <div className="flex justify-between">
            <span className="text-gray-500">Response Time</span>
            <span className="font-medium">{data.latency}</span>
          </div>
        )}
        {data.error && (
          <div className="mt-3 p-3 bg-red-50 rounded-md">
            <p className="text-red-700 text-xs">{data.error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default async function StatusPage() {
  const health = await checkPlatformHealth();
  const allOperational = health.allHealthy;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Platform Status
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Current health and status of Techinika services
          </p>
          {health?.timestamp && (
            <p className="text-sm text-gray-500 mt-2">
              Last checked:{" "}
              {new Date(health.timestamp).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Overall Status
            </h2>
            <div className="flex items-center gap-3">
              <StatusBadge status={allOperational ? "healthy" : "degraded"} />
              <RefreshButton />
            </div>
          </div>
          <p className="text-gray-600">
            {allOperational
              ? "All systems are running normally."
              : "Some services may be experiencing issues."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {Object.entries(health.services).map(([name, data]) => (
            <ServiceCard key={name} name={name} data={data} />
          ))}
        </div>

        <div className="mt-10 text-center text-sm text-gray-500">
          <p>
            Need help?{" "}
            <Link href="/contact" className="text-primary hover:underline">
              Contact Support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
