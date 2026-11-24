import { getEnv } from "@/lib/env";

const globalForEventTokens = globalThis as unknown as {
  __techinikaEventTokenSecret?: string;
};

function getSigningSecret(): string {
  const configured =
    getEnv("EVENT_TOKEN_SECRET") ||
    getEnv("WORKER_API_KEY") ||
    getEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (configured && configured.length > 0) {
    return configured;
  }

  if (!globalForEventTokens.__techinikaEventTokenSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    globalForEventTokens.__techinikaEventTokenSecret = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  return globalForEventTokens.__techinikaEventTokenSecret;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") +
      "=".repeat((4 - (str.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function computeHmacBytes(message: string): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return new Uint8Array(sig);
}

export type EventTokenScope = "registration" | "invoice";

export async function signEventAccessToken(
  scope: EventTokenScope,
  id: string,
): Promise<string> {
  const mac = await computeHmacBytes(`${scope}:${id}`);
  return toBase64Url(mac);
}

export async function verifyEventAccessToken(
  scope: EventTokenScope,
  id: string,
  token: string | null | undefined,
): Promise<boolean> {
  if (!id || !token || typeof token !== "string") return false;
  const provided = fromBase64Url(token.trim());
  if (!provided) return false;

  const expected = await computeHmacBytes(`${scope}:${id}`);
  if (provided.length !== expected.length) return false;

  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) {
    diff |= provided[i] ^ expected[i];
  }
  return diff === 0;
}

export function getPublicSiteUrl(originHint?: string | null): string {
  const configured =
    getEnv("NEXT_PUBLIC_BASE_URL") ||
    getEnv("NEXT_PUBLIC_MAIN_APP_URL") ||
    originHint ||
    "https://techinika.com";
  return configured.replace(/\/+$/, "");
}

export async function buildTicketUrl(
  registrationId: string,
  originHint?: string | null,
): Promise<{ path: string; fullUrl: string; token: string }> {
  const token = await signEventAccessToken("registration", registrationId);
  const path = `/events/registration/${encodeURIComponent(registrationId)}?token=${encodeURIComponent(token)}`;
  const fullUrl = `${getPublicSiteUrl(originHint)}${path}`;
  return { path, fullUrl, token };
}

export async function buildCheckoutUrl(
  invoiceId: string,
  originHint?: string | null,
): Promise<{ path: string; fullUrl: string; token: string }> {
  const token = await signEventAccessToken("invoice", invoiceId);
  const path = `/events/pay/${encodeURIComponent(invoiceId)}?token=${encodeURIComponent(token)}`;
  const fullUrl = `${getPublicSiteUrl(originHint)}${path}`;
  return { path, fullUrl, token };
}
