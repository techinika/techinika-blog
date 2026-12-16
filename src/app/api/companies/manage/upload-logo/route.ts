import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeHttpUrl } from "@/lib/utils";
import {
  authenticateCompanyPortalRequest,
  isSameOriginRequest,
  logCompanyAuditEvent,
  resolveAuthorizedCompany,
} from "@/lib/company-auth";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

type UploadScope = "company_logo" | "event_cover" | "speaker_avatar";

function hasValidImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/gif") {
    const head = buf.subarray(0, 4).toString("ascii");
    return head === "GIF8";
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const rate = checkRateLimit(request, {
    bucket: "company_media_upload",
    limit: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many upload attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const user = await authenticateCompanyPortalRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const companyId =
    typeof formData.get("companyId") === "string"
      ? String(formData.get("companyId")).trim()
      : null;

  const rawScope =
    typeof formData.get("scope") === "string"
      ? String(formData.get("scope")).trim()
      : "company_logo";
  const scope: UploadScope =
    rawScope === "event_cover" || rawScope === "speaker_avatar"
      ? rawScope
      : "company_logo";

  const eventId =
    typeof formData.get("eventId") === "string"
      ? String(formData.get("eventId")).trim()
      : null;

  const { company, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    companyId,
  );
  if (forbidden || !company) {
    return NextResponse.json(
      { error: "You are not authorized to upload images for this company." },
      { status: 403 },
    );
  }

  if (scope === "event_cover" && eventId) {
    if (!UUID_REGEX.test(eventId)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }
    const { data: ev } = await supabase
      .from("events")
      .select("id, organizer_id")
      .eq("id", eventId)
      .maybeSingle();
    if (!ev || ev.organizer_id !== company.id) {
      return NextResponse.json(
        { error: "Event does not belong to your company." },
        { status: 403 },
      );
    }
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only PNG, JPG, WEBP, or GIF images are supported." },
      { status: 400 },
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image must be under 5MB." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      { error: "File content does not match the selected image format." },
      { status: 400 },
    );
  }

  const uploadsUrl = (getEnv("NEXT_PUBLIC_UPLOADS_WORKER_URL") || "").replace(
    /\/+$/,
    "",
  );
  const apiKey = getEnv("WORKER_API_KEY") || "";
  if (!uploadsUrl || !apiKey) {
    return NextResponse.json(
      {
        error:
          "Upload service is not configured. You can paste a direct image URL instead.",
      },
      { status: 503 },
    );
  }

  const cleanName =
    (file.name || "image.png")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 80) || "image.png";

  const folder =
    scope === "event_cover"
      ? `events/${company.id}`
      : scope === "speaker_avatar"
        ? `speakers/${company.id}`
        : `companies/${company.id}`;

  const outbound = new FormData();
  outbound.append(
    "file",
    new Blob([new Uint8Array(buffer)], { type: file.type }),
    cleanName,
  );
  outbound.append("folder", folder);

  const uploadRes = await fetch(`${uploadsUrl}/api/upload`, {
    method: "POST",
    headers: { "X-API-Key": apiKey },
    body: outbound,
    signal: AbortSignal.timeout(15000),
  });

  if (!uploadRes.ok) {
    return NextResponse.json(
      { error: "Upload worker rejected the image." },
      { status: 502 },
    );
  }

  const data = await uploadRes.json().catch(() => null);
  const uploadedUrl = normalizeHttpUrl(
    typeof data?.url === "string"
      ? data.url
      : typeof data?.data?.url === "string"
        ? data.data.url
        : "",
  );

  if (!uploadedUrl) {
    return NextResponse.json(
      { error: "Upload succeeded but no valid image URL was returned." },
      { status: 502 },
    );
  }

  const assetLabel =
    scope === "event_cover"
      ? `${company.name} Event Cover`
      : scope === "speaker_avatar"
        ? `${company.name} Speaker Photo`
        : `${company.name} Logo`;

  let assetId: string | null = null;
  const { data: assetRow } = await supabase
    .from("assets")
    .insert({
      name: assetLabel,
      url: uploadedUrl,
      type: "image",
    })
    .select("id")
    .maybeSingle();

  if (assetRow?.id) {
    assetId = assetRow.id;
  }

  if (scope === "company_logo") {
    await supabase
      .from("featured_startups")
      .update({
        logo_url: uploadedUrl,
        ...(assetId ? { image_ref: assetId } : {}),
      })
      .eq("id", company.id);
  } else if (scope === "event_cover" && eventId) {
    const evUpdate: Record<string, unknown> = {
      cover_image_url: uploadedUrl,
      ...(assetId ? { image_ref: assetId } : {}),
    };
    const { error: evErr } = await supabase
      .from("events")
      .update(evUpdate)
      .eq("id", eventId)
      .eq("organizer_id", company.id);

    if (evErr?.code === "42703") {
      // Fallback if cover_image_url / image_ref columns haven't been migrated yet
      if (assetId) {
        await supabase
          .from("events")
          .update({ image_ref: assetId })
          .eq("id", eventId)
          .eq("organizer_id", company.id);
      }
    }
  }

  await logCompanyAuditEvent(supabase, {
    companyId: company.id,
    actorUserId: user.id,
    actorEmail: user.email,
    action: `uploaded_${scope}`,
    targetType: scope === "event_cover" ? "events" : "featured_startups",
    targetId: scope === "event_cover" ? eventId || undefined : company.id,
    details: { url: uploadedUrl, assetId },
  });

  return NextResponse.json({
    success: true,
    scope,
    url: uploadedUrl,
    assetId,
  });
}
