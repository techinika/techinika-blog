export interface RateLimitConfig {
  bucket: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

interface BucketEntry {
  timestamps: number[];
  expiresAt: number;
}

const MAX_TRACKED_KEYS = 5000;
const store = new Map<string, BucketEntry>();
let lastCleanupAt = 0;

function cleanupExpired(now: number) {
  if (now - lastCleanupAt < 60_000 && store.size < MAX_TRACKED_KEYS) {
    return;
  }
  lastCleanupAt = now;
  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }
  if (store.size > MAX_TRACKED_KEYS) {
    const excess = store.size - MAX_TRACKED_KEYS;
    let removed = 0;
    for (const key of store.keys()) {
      store.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp && cfIp.trim()) return cfIp.trim().slice(0, 64);

  const realIp = request.headers.get("x-real-ip");
  if (realIp && realIp.trim()) return realIp.trim().slice(0, 64);

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded && forwarded.trim()) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return "unknown";
}

export function checkRateLimit(
  request: Request,
  config: RateLimitConfig,
  now = Date.now(),
): RateLimitResult {
  cleanupExpired(now);

  const ip = getClientIp(request);
  const key = `${config.bucket}:${ip}`;
  const windowStart = now - config.windowMs;
  const existing = store.get(key);
  const recent = (existing?.timestamps || []).filter((ts) => ts > windowStart);

  if (recent.length >= config.limit) {
    const oldest = recent[0] ?? now;
    const retryAfterMs = Math.max(1000, oldest + config.windowMs - now);
    store.set(key, {
      timestamps: recent,
      expiresAt: oldest + config.windowMs,
    });
    return {
      allowed: false,
      limit: config.limit,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  store.set(key, {
    timestamps: recent,
    expiresAt: now + config.windowMs,
  });

  return {
    allowed: true,
    limit: config.limit,
    remaining: Math.max(0, config.limit - recent.length),
    retryAfterSeconds: 0,
  };
}

export function clearRateLimitStoreForTests() {
  store.clear();
  lastCleanupAt = 0;
}
