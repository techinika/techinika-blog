import { NextResponse } from "next/server";
import supabase from "@/supabase/supabase";

export const dynamic = 'force-dynamic';

export async function GET() {
  const health = {
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {} as Record<string, { status: string; latency?: string; error?: string }>,
  };

  const checkDatabase = async () => {
    const start = Date.now();
    try {
      const { error } = await supabase.from("categories").select("id").limit(1);
      const latency = `${Date.now() - start}ms`;
      if (error) throw error;
      return { status: "healthy", latency };
    } catch (e) {
      return { status: "unhealthy", error: String(e) };
    }
  };

  const checkStorage = async () => {
    const start = Date.now();
    try {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
      
      if (!cloudName || !uploadPreset) {
        return { status: "unconfigured", error: "Storage not configured" };
      }
      
      return { status: "configured", latency: `${Date.now() - start}ms` };
    } catch (e) {
      return { status: "unhealthy", error: String(e) };
    }
  };

  const checkAIServices = async () => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return { status: "unconfigured", error: "AI services not configured" };
      }
      return { status: "configured", latency: "N/A" };
    } catch (e) {
      return { status: "unhealthy", error: String(e) };
    }
  };

  const [databaseHealth, storageHealth, aiHealth] = await Promise.all([
    checkDatabase(),
    checkStorage(),
    checkAIServices(),
  ]);

  health.services.database = databaseHealth;
  health.services.storage = storageHealth;
  health.services.ai = aiHealth;

  const allHealthy = Object.values(health.services).every(
    (s) => s.status === "healthy" || s.status === "configured" || s.status === "unconfigured"
  );

  return NextResponse.json(
    allHealthy ? health : { ...health, status: "degraded" },
    { status: allHealthy ? 200 : 503 }
  );
}