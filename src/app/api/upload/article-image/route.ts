import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/supabase-server";
import { getEnv } from "@/lib/env";

const UPLOADS_WORKER_URL = (
  getEnv("NEXT_PUBLIC_UPLOADS_WORKER_URL") || "https://uploads.api.techinika.com"
).replace(/\/+$/, "");

export async function POST(req: Request) {
  try {
    const auth = await authenticateRequest();
    if ("error" in auth) {
      return auth.error;
    }
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("folder", "draft-article-images");

    const response = await fetch(`${UPLOADS_WORKER_URL}/api/upload`, {
      method: "POST",
      headers: {
        "X-API-Key": getEnv("WORKER_API_KEY") || "",
      },
      body: uploadForm,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Upload worker error:", data);
      throw new Error(data.error || "Upload failed");
    }

    return NextResponse.json({
      url: data.url,
    });
  } catch (error) {
    console.error("Upload error:", error);

    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
