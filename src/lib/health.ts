import supabase from "@/supabase/supabase";
import { getEnv } from "@/lib/env";

export interface ServiceStatus {
  status: string;
  latency?: string;
  error?: string;
}

export interface HealthCheckResult {
  status: "ok" | "degraded";
  timestamp: string;
  services: Record<string, ServiceStatus>;
  allHealthy: boolean;
}

export async function checkPlatformHealth(): Promise<HealthCheckResult> {
  const checkDatabase = async (): Promise<ServiceStatus> => {
    const start = Date.now();
    try {
      const { error } = await supabase.from("categories").select("id").limit(1);
      const latency = `${Date.now() - start}ms`;
      if (error) {
        console.error("Database health check failed:", error);
        return { status: "unhealthy", error: "Database connection failed" };
      }
      return { status: "healthy", latency };
    } catch (e) {
      console.error("Database health check exception:", e);
      return { status: "unhealthy", error: "Database check failed" };
    }
  };

  const checkStorage = async (): Promise<ServiceStatus> => {
    const start = Date.now();
    try {
      const uploadsUrl = getEnv("NEXT_PUBLIC_UPLOADS_WORKER_URL");
      if (!uploadsUrl || !getEnv("WORKER_API_KEY")) {
        return { status: "unconfigured", error: "Storage not configured" };
      }
      return { status: "configured", latency: `${Date.now() - start}ms` };
    } catch {
      return { status: "unhealthy", error: "Storage check failed" };
    }
  };

  const checkAIServices = async (): Promise<ServiceStatus> => {
    try {
      if (!getEnv("NEXT_PUBLIC_AI_WORKER_URL") && !getEnv("GEMINI_API_KEY")) {
        return { status: "unconfigured", error: "AI services not configured" };
      }
      return { status: "configured", latency: "N/A" };
    } catch {
      return { status: "unhealthy", error: "AI service check failed" };
    }
  };

  const [databaseHealth, storageHealth, aiHealth] = await Promise.all([
    checkDatabase(),
    checkStorage(),
    checkAIServices(),
  ]);

  const services: Record<string, ServiceStatus> = {
    database: databaseHealth,
    storage: storageHealth,
    ai: aiHealth,
  };

  const allHealthy = Object.values(services).every(
    (s) =>
      s.status === "healthy" ||
      s.status === "configured" ||
      s.status === "unconfigured",
  );

  return {
    status: allHealthy ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    services,
    allHealthy,
  };
}
