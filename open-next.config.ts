import type {
  CacheEntryType,
  CacheValue,
  IncrementalCache,
  WithLastModified,
} from "@opennextjs/aws/types/overrides.js";
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import { purgeCache } from "@opennextjs/cloudflare/overrides/cache-purge/index";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import queueCache from "@opennextjs/cloudflare/overrides/queue/queue-cache";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

const r2RegionalCache = withRegionalCache(r2IncrementalCache, {
  mode: "long-lived",
  shouldLazilyUpdateOnCacheHit: true,
});

/**
 * Per-page prerendered data is baked into Workers Static Assets at deploy time
 * (see `static-assets-incremental-cache`), so it is served from the edge
 * without invoking the Worker. Anything not covered by `generateStaticParams`
 * (e.g. freshly published content) falls back to the R2-backed incremental
 * cache served through the Cloudflare Cache API for fast regional hits.
 */
class StaticAssetsThenR2IncrementalCache implements IncrementalCache {
  name = staticAssetsIncrementalCache.name;

  async get<CacheType extends CacheEntryType = "cache">(
    key: string,
    cacheType?: CacheType,
  ): Promise<WithLastModified<CacheValue<CacheType>> | null> {
    const staticEntry = await staticAssetsIncrementalCache.get(key, cacheType);
    if (staticEntry) {
      return staticEntry;
    }
    return r2RegionalCache.get(key, cacheType);
  }

  async set<CacheType extends CacheEntryType = "cache">(
    key: string,
    value: CacheValue<CacheType>,
    isFetch?: CacheType,
  ): Promise<void> {
    await r2RegionalCache.set(key, value, isFetch);
  }

  async delete(key: string): Promise<void> {
    await r2RegionalCache.delete(key);
  }
}

export default defineCloudflareConfig({
  incrementalCache: new StaticAssetsThenR2IncrementalCache(),
  queue: queueCache(doQueue, {
    waitForQueueAck: true,
  }),
  tagCache: doShardedTagCache({
    baseShardSize: 4,
  }),
  cachePurge: purgeCache({ type: "durableObject" }),
  enableCacheInterception: true,
});