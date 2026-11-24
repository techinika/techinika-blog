import { getEnv } from "@/lib/env";

const PAYPACK_BASE_URL = "https://payments.paypack.rw/api";

export function isPaypackConfigured(): boolean {
  return Boolean(getEnv("PAYPACK_CLIENT_ID") && getEnv("PAYPACK_CLIENT_SECRET"));
}

export function isPesapalConfigured(): boolean {
  return Boolean(
    getEnv("PESAPAL_CONSUMER_KEY") && getEnv("PESAPAL_CONSUMER_SECRET"),
  );
}

export function getPesapalBaseUrl(): string {
  const env = (getEnv("PESAPAL_ENV") || "live").trim().toLowerCase();
  return env === "sandbox"
    ? "https://cybqa.pesapal.com/pesapalv3"
    : "https://pay.pesapal.com/v3";
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i += 1) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

/**
 * Normalizes a Rwandan MTN MoMo or Airtel Money phone number into `07XXXXXXXX`.
 * Returns null if the number is not a valid Rwandan mobile wallet number.
 */
export function normalizeRwandaPhone(rawPhone: string): string | null {
  const digits = rawPhone.replace(/[\s\-().+]/g, "");
  let local = digits;

  if (local.startsWith("250") && local.length === 12) {
    local = `0${local.slice(3)}`;
  } else if (local.startsWith("7") && local.length === 9) {
    local = `0${local}`;
  }

  if (!/^07[2389]\d{7}$/.test(local)) {
    return null;
  }

  return local;
}

export function detectMobileNetwork(
  normalizedPhone: string,
): "mtn_momo" | "airtel_money" {
  return normalizedPhone.startsWith("072") || normalizedPhone.startsWith("073")
    ? "airtel_money"
    : "mtn_momo";
}

async function getPaypackAccessToken(): Promise<string> {
  const clientId = getEnv("PAYPACK_CLIENT_ID");
  const clientSecret = getEnv("PAYPACK_CLIENT_SECRET");

  if (!clientId || !clientSecret) {
    throw new Error("Paypack credentials are not configured");
  }

  const res = await fetch(`${PAYPACK_BASE_URL}/auth/agents/authorize`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
    }),
    signal: AbortSignal.timeout(12000),
  });

  const data = await res.json().catch(() => null);
  const accessToken =
    typeof data?.access === "string"
      ? data.access
      : typeof data?.access_token === "string"
        ? data.access_token
        : "";

  if (!res.ok || !accessToken) {
    throw new Error(data?.message || "Failed to authenticate with Paypack");
  }

  return accessToken;
}

export interface PaypackCashinResult {
  ref: string;
  status: string;
  kind: string;
  amount: number;
}

export async function initiatePaypackCashin(params: {
  amount: number;
  phone: string;
}): Promise<PaypackCashinResult> {
  const token = await getPaypackAccessToken();
  const webhookMode = (
    getEnv("PAYPACK_WEBHOOK_MODE") ||
    (process.env.NODE_ENV === "production" ? "production" : "development")
  ).toLowerCase();

  const res = await fetch(`${PAYPACK_BASE_URL}/transactions/cashin`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "X-Webhook-Mode":
        webhookMode === "development" ? "development" : "production",
    },
    body: JSON.stringify({
      amount: Math.round(params.amount),
      number: params.phone,
    }),
    signal: AbortSignal.timeout(15000),
  });

  const data = await res.json().catch(() => null);
  const tx = data?.data && typeof data.data === "object" ? data.data : data;

  if (!res.ok || !tx?.ref) {
    throw new Error(
      data?.message ||
        data?.error ||
        "Paypack could not initiate Mobile Money prompt",
    );
  }

  return {
    ref: String(tx.ref),
    status: String(tx.status || "pending").toLowerCase(),
    kind: String(tx.kind || "CASHIN").toUpperCase(),
    amount: Number(tx.amount) || Math.round(params.amount),
  };
}

export interface PaypackVerifyResult {
  verified: boolean;
  status: "successful" | "failed" | "pending" | "unknown";
  reason?: string;
  ref?: string;
  amount?: number;
  kind?: string;
}

export async function verifyPaypackTransaction(
  ref: string,
  expectedAmount: number,
  expectedCurrency: string,
): Promise<PaypackVerifyResult> {
  if (!isPaypackConfigured()) {
    return {
      verified: false,
      status: "unknown",
      reason: "Paypack is not configured",
    };
  }

  if ((expectedCurrency || "RWF").toUpperCase() !== "RWF") {
    return {
      verified: false,
      status: "failed",
      reason: "Paypack only supports RWF transactions",
    };
  }

  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(ref)) {
    return {
      verified: false,
      status: "unknown",
      reason: "Invalid Paypack transaction reference",
    };
  }

  const token = await getPaypackAccessToken();
  let res = await fetch(
    `${PAYPACK_BASE_URL}/transactions/find/${encodeURIComponent(ref)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(12000),
    },
  );

  if (res.status === 404) {
    res = await fetch(
      `${PAYPACK_BASE_URL}/transactions/find?ref=${encodeURIComponent(ref)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: AbortSignal.timeout(12000),
      },
    );
  }

  const payload = await res.json().catch(() => null);
  const tx =
    payload?.data && typeof payload.data === "object" ? payload.data : payload;

  if (!res.ok || !tx || !tx.ref) {
    return {
      verified: false,
      status: "pending",
      reason: payload?.message || "Transaction not yet finalized on Paypack",
    };
  }

  const txStatus = String(tx.status || "").toLowerCase();
  const txKind = String(tx.kind || "CASHIN").toUpperCase();
  const paidAmount = Number(tx.amount) || 0;

  if (txKind && txKind !== "CASHIN") {
    return {
      verified: false,
      status: "failed",
      reason: "Invalid transaction kind",
    };
  }

  if (txStatus === "failed" || txStatus === "cancelled") {
    return {
      verified: false,
      status: "failed",
      ref: String(tx.ref),
      reason: `Mobile Money transaction ${txStatus}`,
    };
  }

  if (txStatus !== "successful") {
    return {
      verified: false,
      status: "pending",
      ref: String(tx.ref),
      reason: `Transaction status is ${txStatus || "pending"}`,
    };
  }

  if (paidAmount < expectedAmount) {
    return {
      verified: false,
      status: "failed",
      ref: String(tx.ref),
      reason: "Paid amount is less than invoice total",
    };
  }

  return {
    verified: true,
    status: "successful",
    ref: String(tx.ref),
    amount: paidAmount,
    kind: txKind,
  };
}

export async function verifyPaypackWebhookSignature(
  rawBody: string,
  signatureHeader: string,
): Promise<boolean> {
  const secret = getEnv("PAYPACK_WEBHOOK_SECRET");
  if (!secret || !signatureHeader) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(rawBody),
  );

  const bytes = new Uint8Array(signatureBuffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const computedBase64 = btoa(binary);

  return timingSafeEqualStrings(signatureHeader.trim(), computedBase64);
}

async function getPesapalAccessToken(): Promise<string> {
  const consumerKey = getEnv("PESAPAL_CONSUMER_KEY");
  const consumerSecret = getEnv("PESAPAL_CONSUMER_SECRET");

  if (!consumerKey || !consumerSecret) {
    throw new Error("Pesapal credentials are not configured");
  }

  const baseUrl = getPesapalBaseUrl();
  const res = await fetch(`${baseUrl}/api/Auth/RequestToken`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      consumer_key: consumerKey,
      consumer_secret: consumerSecret,
    }),
    signal: AbortSignal.timeout(12000),
  });

  const data = await res.json().catch(() => null);
  const token = typeof data?.token === "string" ? data.token : "";

  if (!res.ok || !token) {
    throw new Error(
      data?.error?.message ||
        data?.message ||
        "Failed to authenticate with Pesapal",
    );
  }

  return token;
}

async function resolvePesapalIpnId(
  token: string,
  originUrl: string,
): Promise<string> {
  const configuredIpnId = getEnv("PESAPAL_IPN_ID");
  if (configuredIpnId) {
    return configuredIpnId;
  }

  const baseUrl = getPesapalBaseUrl();
  const ipnUrl = `${originUrl.replace(/\/+$/, "")}/api/events/pay/webhook?provider=pesapal`;

  const res = await fetch(`${baseUrl}/api/URLSetup/RegisterIPN`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      url: ipnUrl,
      ipn_notification_type: "GET",
    }),
    signal: AbortSignal.timeout(12000),
  });

  const data = await res.json().catch(() => null);
  const ipnId =
    typeof data?.ipn_id === "string"
      ? data.ipn_id
      : typeof data?.notification_id === "string"
        ? data.notification_id
        : "";

  if (!res.ok || !ipnId) {
    throw new Error(
      data?.error?.message ||
        data?.message ||
        "Failed to register Pesapal IPN listener",
    );
  }

  return ipnId;
}

export interface PesapalOrderResult {
  orderTrackingId: string;
  merchantReference: string;
  redirectUrl: string;
}

export async function initiatePesapalOrder(params: {
  merchantReference: string;
  amount: number;
  currency: string;
  description: string;
  callbackUrl: string;
  originUrl: string;
  email: string;
  fullName: string;
  phone?: string | null;
}): Promise<PesapalOrderResult> {
  const token = await getPesapalAccessToken();
  const ipnId = await resolvePesapalIpnId(token, params.originUrl);
  const baseUrl = getPesapalBaseUrl();

  const nameParts = params.fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || "Guest";
  const lastName =
    nameParts.length > 1 ? nameParts.slice(1).join(" ") : "Attendee";

  const res = await fetch(`${baseUrl}/api/Transactions/SubmitOrderRequest`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id: params.merchantReference,
      currency: params.currency.toUpperCase(),
      amount: Number(params.amount),
      description: params.description.slice(0, 100),
      callback_url: params.callbackUrl,
      notification_id: ipnId,
      billing_address: {
        email_address: params.email || "guest@techinika.com",
        phone_number: params.phone || "",
        country_code: "RW",
        first_name: firstName,
        middle_name: "",
        last_name: lastName,
        line_1: "",
        line_2: "",
        city: "Kigali",
        state: "",
        postal_code: "",
        zip_code: "",
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  const data = await res.json().catch(() => null);
  const redirectUrl =
    typeof data?.redirect_url === "string" ? data.redirect_url : "";
  const orderTrackingId =
    typeof data?.order_tracking_id === "string" ? data.order_tracking_id : "";

  if (!res.ok || !redirectUrl || !orderTrackingId || data?.error?.message) {
    throw new Error(
      data?.error?.message ||
        data?.message ||
        "Failed to initialize Pesapal card checkout",
    );
  }

  return {
    orderTrackingId,
    merchantReference: String(
      data?.merchant_reference || params.merchantReference,
    ),
    redirectUrl,
  };
}

export interface PesapalVerifyResult {
  verified: boolean;
  status: "completed" | "failed" | "pending" | "unknown";
  reason?: string;
  orderTrackingId?: string;
  merchantReference?: string;
  paymentMethod?: string;
  confirmationCode?: string;
  amount?: number;
  currency?: string;
}

export async function verifyPesapalTransaction(
  orderTrackingId: string,
  expectedMerchantRef: string | null | undefined,
  expectedAmount: number,
  expectedCurrency: string,
): Promise<PesapalVerifyResult> {
  if (!isPesapalConfigured()) {
    return {
      verified: false,
      status: "unknown",
      reason: "Pesapal is not configured",
    };
  }

  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(orderTrackingId)) {
    return {
      verified: false,
      status: "unknown",
      reason: "Invalid Pesapal order tracking identifier",
    };
  }

  const token = await getPesapalAccessToken();
  const baseUrl = getPesapalBaseUrl();

  const res = await fetch(
    `${baseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(12000),
    },
  );

  const data = await res.json().catch(() => null);

  if (!res.ok || !data || data?.error?.code) {
    return {
      verified: false,
      status: "pending",
      reason:
        data?.error?.message ||
        data?.message ||
        "Could not retrieve Pesapal transaction status",
    };
  }

  const statusCode = Number(data.status_code);
  const statusDesc = String(data.payment_status_description || "").toLowerCase();

  if (
    statusCode === 2 ||
    statusCode === 3 ||
    statusDesc === "failed" ||
    statusDesc === "reversed"
  ) {
    return {
      verified: false,
      status: "failed",
      orderTrackingId,
      reason:
        data.description ||
        `Card transaction ${statusDesc || "failed"}`,
    };
  }

  if (statusCode !== 1 && statusDesc !== "completed") {
    return {
      verified: false,
      status: "pending",
      orderTrackingId,
      reason: `Payment status is ${statusDesc || "pending"}`,
    };
  }

  if (
    expectedMerchantRef &&
    data.merchant_reference &&
    data.merchant_reference !== expectedMerchantRef
  ) {
    return {
      verified: false,
      status: "failed",
      orderTrackingId,
      reason: "Merchant reference mismatch",
    };
  }

  const paidCurrency = String(data.currency || "").toUpperCase();
  const targetCurrency = (expectedCurrency || "RWF").toUpperCase();
  if (paidCurrency && paidCurrency !== targetCurrency) {
    return {
      verified: false,
      status: "failed",
      orderTrackingId,
      reason: "Payment currency mismatch",
    };
  }

  const paidAmount = Number(data.amount) || 0;
  if (paidAmount < expectedAmount) {
    return {
      verified: false,
      status: "failed",
      orderTrackingId,
      reason: "Paid amount is less than invoice total",
    };
  }

  return {
    verified: true,
    status: "completed",
    orderTrackingId,
    merchantReference: String(data.merchant_reference || ""),
    paymentMethod: String(data.payment_method || "card"),
    confirmationCode: data.confirmation_code
      ? String(data.confirmation_code)
      : undefined,
    amount: paidAmount,
    currency: paidCurrency || targetCurrency,
  };
}
