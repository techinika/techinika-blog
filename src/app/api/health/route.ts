import { NextResponse } from "next/server";
import { checkPlatformHealth } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const { allHealthy, status, timestamp, services } = await checkPlatformHealth();

  return NextResponse.json(
    { status, timestamp, services },
    { status: allHealthy ? 200 : 503 },
  );
}