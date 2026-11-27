import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { getEventAdminClient } from "@/lib/event-service";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeHttpUrl } from "@/lib/utils";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sanitizeSupabaseReason(error: {
  code?: string;
  message?: string;
  hint?: string;
}): { code: string; reason: string } {
  const rawCode = error.code || "";
  const rawMessage = (error.message || "").trim();

  if (
    rawCode === "42P01" ||
    /relation .*subscribers.* does not exist/i.test(rawMessage)
  ) {
    return {
      code: "SUPABASE_TABLE_MISSING",
      reason: 'The "subscribers" table is missing in the database.',
    };
  }

  if (
    /invalid api key|jwt|unauthorized|401|permission denied/i.test(rawMessage) ||
    rawCode === "42501"
  ) {
    return {
      code: "SUPABASE_AUTH_OR_PERMISSION",
      reason:
        "Database rejected the server credentials or permissions (check SUPABASE_SERVICE_ROLE_KEY / RLS).",
    };
  }

  if (rawCode === "42703") {
    return {
      code: "SUPABASE_COLUMN_MISSING",
      reason: "A required column is missing in the subscribers table.",
    };
  }

  const safeSummary = rawMessage
    .replace(/https?:\/\/\S+/gi, "[redacted-url]")
    .slice(0, 140);

  return {
    code: rawCode ? `SUPABASE_${rawCode}` : "SUPABASE_ERROR",
    reason: safeSummary || "Database operation failed.",
  };
}

export async function POST(req: Request) {
  try {
    const rate = checkRateLimit(req, {
      bucket: "newsletter_subscribe",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          stage: "rate_limit",
          code: "RATE_LIMITED",
          message: "Too many subscription attempts. Please try again shortly.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const rawBaseUrl =
      getEnv("LISTMONK_BASE_URL") || getEnv("NEXT_PUBLIC_LISTMONK_URL");
    const normalizedBaseUrl = normalizeHttpUrl(rawBaseUrl);
    const listmonkBaseUrl = normalizedBaseUrl
      ? normalizedBaseUrl.replace(/\/+$/, "")
      : null;

    const rawListUuid = getEnv("LISTMONK_BLOG_LIST_UUID")?.trim() || "";
    const listUuids = rawListUuid
      .split(",")
      .map((item) => item.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);

    if (!listmonkBaseUrl) {
      console.error("[newsletter/subscribe] Missing or invalid LISTMONK_BASE_URL");
      return NextResponse.json(
        {
          success: false,
          stage: "config",
          code: "LISTMONK_BASE_URL_MISSING",
          message:
            "Newsletter service URL is not configured (LISTMONK_BASE_URL).",
        },
        { status: 503 },
      );
    }

    if (listUuids.length === 0 || listUuids.some((id) => !UUID_REGEX.test(id))) {
      console.error(
        "[newsletter/subscribe] Missing or malformed LISTMONK_BLOG_LIST_UUID",
      );
      return NextResponse.json(
        {
          success: false,
          stage: "config",
          code: "LISTMONK_LIST_UUID_INVALID",
          message:
            "Newsletter list UUID is missing or invalid (LISTMONK_BLOG_LIST_UUID).",
        },
        { status: 503 },
      );
    }

    const supabase = getEventAdminClient();
    if (!supabase) {
      console.error(
        "[newsletter/subscribe] Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_PROJECT_URL",
      );
      return NextResponse.json(
        {
          success: false,
          stage: "config",
          code: "SUPABASE_NOT_CONFIGURED",
          message: "Subscriber database credentials are not configured.",
        },
        { status: 503 },
      );
    }

    let rawEmail: unknown;
    let rawName: unknown;
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return NextResponse.json(
          {
            success: false,
            stage: "validation",
            code: "INVALID_JSON_PAYLOAD",
            message: "Invalid JSON request payload.",
          },
          { status: 400 },
        );
      }
      rawEmail = (body as Record<string, unknown>).email;
      rawName = (body as Record<string, unknown>).name;
    } else {
      const body = await req.formData().catch(() => null);
      if (!body) {
        return NextResponse.json(
          {
            success: false,
            stage: "validation",
            code: "INVALID_FORM_PAYLOAD",
            message: "Invalid form request payload.",
          },
          { status: 400 },
        );
      }
      rawEmail = body.get("email");
      rawName = body.get("name");
    }

    const email =
      typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    const name =
      typeof rawName === "string" ? rawName.trim().slice(0, 150) : "";

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        {
          success: false,
          stage: "validation",
          code: "INVALID_EMAIL",
          message: "Please enter a valid email address.",
        },
        { status: 400 },
      );
    }

    // 1. Block duplicate subscriptions if email already exists in subscribers table
    const escapedEmail = email.replace(/[\\%_]/g, "\\$&");
    const { data: existingSubscriber, error: lookupError } = await supabase
      .from("subscribers")
      .select("id")
      .ilike("email", escapedEmail)
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      const safeErr = sanitizeSupabaseReason(lookupError);
      console.error("[newsletter/subscribe] Supabase lookup failed:", {
        code: lookupError.code,
        message: lookupError.message,
      });
      return NextResponse.json(
        {
          success: false,
          stage: "database_lookup",
          code: safeErr.code,
          message: `Unable to verify subscription status: ${safeErr.reason}`,
        },
        { status: 500 },
      );
    }

    if (existingSubscriber) {
      return NextResponse.json(
        {
          success: false,
          alreadySubscribed: true,
          stage: "duplicate_check",
          code: "ALREADY_SUBSCRIBED",
          message: "This email is already subscribed.",
        },
        { status: 409 },
      );
    }

    // 2. Save subscriber to Listmonk public subscription endpoint
    const listmonkEndpoint = `${listmonkBaseUrl}/api/public/subscription`;
    const payload: {
      email: string;
      list_uuids: string[];
      name?: string;
    } = {
      email,
      list_uuids: listUuids,
      ...(name ? { name } : {}),
    };

    let response: Response;
    try {
      response = await fetch(listmonkEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      });
    } catch (fetchErr) {
      const errName =
        fetchErr instanceof Error ? fetchErr.name : "NetworkError";
      const errMsg =
        fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
      const isTimeout = errName === "TimeoutError" || errName === "AbortError";

      console.error("[newsletter/subscribe] Listmonk network error:", {
        endpoint: listmonkEndpoint,
        errName,
        errMsg,
      });

      return NextResponse.json(
        {
          success: false,
          stage: "listmonk_network",
          code: isTimeout ? "LISTMONK_TIMEOUT" : "LISTMONK_UNREACHABLE",
          message: isTimeout
            ? "Newsletter service timed out. Please try again."
            : `Could not connect to newsletter service (${errMsg || errName}).`,
        },
        { status: isTimeout ? 504 : 502 },
      );
    }

    const rawBody = await response.text().catch(() => "");
    let data: Record<string, unknown> = {};
    if (rawBody) {
      try {
        const parsed = JSON.parse(rawBody);
        if (parsed && typeof parsed === "object") {
          data = parsed as Record<string, unknown>;
        }
      } catch {
        // Non-JSON response (e.g. HTML 404/502 error page from proxy/nginx)
      }
    }

    if (!response.ok || data.data === false) {
      const upstreamMessage =
        typeof data.message === "string" && data.message.trim()
          ? data.message.trim()
          : `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`;

      console.error("[newsletter/subscribe] Listmonk subscription rejected:", {
        endpoint: listmonkEndpoint,
        status: response.status,
        statusText: response.statusText,
        data,
        bodyPreview: rawBody.slice(0, 300),
      });

      return NextResponse.json(
        {
          success: false,
          stage: "listmonk_response",
          code: `LISTMONK_HTTP_${response.status}`,
          message: `Newsletter signup failed (${upstreamMessage}).`,
        },
        { status: 502 },
      );
    }

    // 3. Persist subscriber to Supabase subscribers table
    const insertPayload: Record<string, unknown> = {
      email,
      subscribed: true,
      ...(name ? { name } : {}),
    };

    let { error: insertError } = await supabase
      .from("subscribers")
      .insert(insertPayload);

    // Fallback if subscribers.name column has not been migrated yet
    if (insertError?.code === "42703" && name) {
      const fallback = await supabase
        .from("subscribers")
        .insert({ email, subscribed: true });
      insertError = fallback.error;
    }

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          {
            success: false,
            alreadySubscribed: true,
            stage: "database_insert",
            code: "ALREADY_SUBSCRIBED",
            message: "This email is already subscribed.",
          },
          { status: 409 },
        );
      }

      const safeErr = sanitizeSupabaseReason(insertError);
      console.error("[newsletter/subscribe] Supabase insert failed:", {
        code: insertError.code,
        message: insertError.message,
      });

      return NextResponse.json(
        {
          success: false,
          stage: "database_insert",
          code: safeErr.code,
          message: `Subscribed to mailing service, but could not save to subscribers table: ${safeErr.reason}`,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Subscribed successfully!",
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Unknown server error";
    console.error("[newsletter/subscribe] Unexpected error:", err);
    return NextResponse.json(
      {
        success: false,
        stage: "unexpected",
        code: "UNEXPECTED_ERROR",
        message: `Unexpected subscription error: ${reason}`,
      },
      { status: 500 },
    );
  }
}
