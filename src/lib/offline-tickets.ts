"use client";

export interface OfflineTicketRecord {
  registrationId: string;
  status: string;
  ticketName: string;
  amount: number;
  currency: string;
  attendeeName: string;
  attendeeEmail: string;
  createdAt: string;
  checkedInAt?: string | null;
  token: string;
  event: {
    id: string;
    title: string;
    slug: string;
    location?: string | null;
    format?: string | null;
    dateLabel?: string | null;
  } | null;
  invoice: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    paymentMethod?: string | null;
    paymentReference?: string | null;
    paidAt?: string | null;
    checkoutUrl?: string | null;
    token?: string | null;
  } | null;
  qrPayload: string;
  savedAt: string;
}

const DB_NAME = "techinika_pwa_db";
const DB_VERSION = 1;
const STORE_NAME = "tickets";
const FALLBACK_STORAGE_KEY = "techinika_offline_tickets_v1";

function openTicketsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: "registrationId",
        });
        store.createIndex("savedAt", "savedAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error("Failed to open IndexedDB"));
  });
}

function readFallbackMap(): Record<string, OfflineTicketRecord> {
  try {
    if (typeof window === "undefined") return {};
    const raw = window.localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, OfflineTicketRecord>)
      : {};
  } catch {
    return {};
  }
}

function writeFallbackMap(map: Record<string, OfflineTicketRecord>): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

function sortTickets(list: OfflineTicketRecord[]): OfflineTicketRecord[] {
  return [...list].sort((a, b) => {
    const aTime = Date.parse(a.savedAt || a.createdAt || "") || 0;
    const bTime = Date.parse(b.savedAt || b.createdAt || "") || 0;
    return bTime - aTime;
  });
}

export async function saveOfflineTicket(
  record: OfflineTicketRecord,
): Promise<void> {
  if (typeof window === "undefined" || !record?.registrationId) return;

  const normalized: OfflineTicketRecord = {
    ...record,
    attendeeEmail: (record.attendeeEmail || "").trim().toLowerCase(),
    savedAt: record.savedAt || new Date().toISOString(),
  };

  const fallback = readFallbackMap();
  fallback[normalized.registrationId] = normalized;
  writeFallbackMap(fallback);

  try {
    const db = await openTicketsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(normalized);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // LocalStorage fallback already persisted
  }
}

export async function getOfflineTicket(
  registrationId: string,
): Promise<OfflineTicketRecord | null> {
  if (typeof window === "undefined" || !registrationId) return null;

  try {
    const db = await openTicketsDb();
    const result = await new Promise<OfflineTicketRecord | null>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(registrationId);
        req.onsuccess = () =>
          resolve((req.result as OfflineTicketRecord | undefined) ?? null);
        req.onerror = () => reject(req.error);
      },
    );
    db.close();
    if (result) return result;
  } catch {
    // Fall back to localStorage below
  }

  const fallback = readFallbackMap();
  return fallback[registrationId] ?? null;
}

export async function getAllOfflineTickets(): Promise<OfflineTicketRecord[]> {
  if (typeof window === "undefined") return [];

  try {
    const db = await openTicketsDb();
    const list = await new Promise<OfflineTicketRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () =>
        resolve((req.result as OfflineTicketRecord[] | undefined) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (list.length > 0) {
      return sortTickets(list);
    }
  } catch {
    // Fall back to localStorage below
  }

  const fallback = readFallbackMap();
  return sortTickets(Object.values(fallback));
}

export async function removeOfflineTicket(
  registrationId: string,
): Promise<void> {
  if (typeof window === "undefined" || !registrationId) return;

  const fallback = readFallbackMap();
  delete fallback[registrationId];
  writeFallbackMap(fallback);

  try {
    const db = await openTicketsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(registrationId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // LocalStorage fallback already updated
  }
}

/**
 * Notifies the active Service Worker to pre-cache the pass page, API response,
 * and offline ticket wallet while the attendee is online.
 */
export async function cacheTicketUrlsInServiceWorker(
  registrationId: string,
  token?: string | null,
): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const urls = ["/events/my-tickets", "/offline"];
  if (registrationId) {
    const encodedId = encodeURIComponent(registrationId);
    const tokenSuffix = token ? `?token=${encodeURIComponent(token)}` : "";
    urls.push(`/events/registration/${encodedId}${tokenSuffix}`);
    if (token) {
      urls.push(`/api/events/registration/${encodedId}${tokenSuffix}`);
    }
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const worker =
      navigator.serviceWorker.controller ||
      registration.active ||
      registration.waiting;
    worker?.postMessage({ type: "CACHE_URLS", urls });
  } catch {
    // Ignore SW postMessage errors
  }
}
