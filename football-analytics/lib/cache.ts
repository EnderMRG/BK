/**
 * lib/cache.ts
 *
 * Generic Redis cache utility.
 *
 * Provides a simple, typed wrapper around the Upstash Redis client for
 * get/set/delete/invalidate operations. All Route Handlers and services
 * interact with Redis through this module rather than the client directly.
 *
 * TTL Constants are defined here as the single source of truth, mapping
 * directly to the refresh intervals specified in the PRD.
 */

import { redis } from "@/lib/redis";
import { logger } from "@/lib/logger";

// ---------------------------------------------------------------------------
// TTL Constants (seconds) — sourced directly from PRD refresh strategy table
// ---------------------------------------------------------------------------
export const CacheTTL = {
  /** Live match data — 60 seconds */
  LIVE_MATCHES: 60,
  /** Live match statistics — 60 seconds */
  MATCH_STATISTICS: 60,
  /** Live match events — 60 seconds */
  MATCH_EVENTS: 60,
  /** Fixtures and schedules — 30 minutes */
  FIXTURES: 30 * 60,
  /** Match results — 30 minutes */
  RESULTS: 30 * 60,
  /** League standings — 1 hour */
  STANDINGS: 60 * 60,
  /** Competition metadata — 24 hours */
  COMPETITIONS: 24 * 60 * 60,
  /** Team profiles — 24 hours */
  TEAM_PROFILES: 24 * 60 * 60,
  /** Player profiles — 24 hours */
  PLAYER_PROFILES: 24 * 60 * 60,
  /** Squad information — 24 hours */
  SQUAD: 24 * 60 * 60,

  /** Transfers — 24 hours */
  TRANSFERS: 24 * 60 * 60,
  /** Injuries — 24 hours */
  INJURIES: 24 * 60 * 60,
  /** Search results — 5 minutes */
  SEARCH: 5 * 60,
  /** Analytics / aggregated data — 1 hour */
  ANALYTICS: 60 * 60,
} as const;

export type CacheTTLKey = keyof typeof CacheTTL;

// ---------------------------------------------------------------------------
// Cache Key Builder
// ---------------------------------------------------------------------------

/**
 * Builds a namespaced cache key from arbitrary segments.
 * All parts are joined with ":" and lowercased.
 *
 * @example buildCacheKey("fixtures", "2024", "pl") → "fixtures:2024:pl"
 */
export function buildCacheKey(...parts: (string | number)[]): string {
  return parts
    .map((p) => String(p).toLowerCase().replace(/\s+/g, "-"))
    .join(":");
}

// ---------------------------------------------------------------------------
// Core Cache Operations
// ---------------------------------------------------------------------------

/**
 * Retrieves a value from the cache.
 * Returns null on cache miss or deserialization error.
 */
export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const value = await redis.get<T>(key);
    if (value !== null) {
      logger.debug(`[Cache] HIT: ${key}`);
    } else {
      logger.debug(`[Cache] MISS: ${key}`);
    }
    return value;
  } catch (error) {
    logger.error(`[Cache] GET error for key "${key}":`, error);
    return null; // Graceful degradation — never break the request
  }
}

/**
 * Stores a value in the cache with a TTL in seconds.
 * Silently fails on error to avoid blocking the response.
 */
export async function setCache<T>(
  key: string,
  value: T,
  ttl: number
): Promise<void> {
  try {
    await redis.set(key, value, { ex: ttl });
    logger.debug(`[Cache] SET: ${key} (TTL: ${ttl}s)`);
  } catch (error) {
    logger.error(`[Cache] SET error for key "${key}":`, error);
    // Non-fatal — the response will still be returned without caching
  }
}

/**
 * Deletes a single key from the cache.
 */
export async function deleteCache(key: string): Promise<void> {
  try {
    await redis.del(key);
    logger.debug(`[Cache] DELETE: ${key}`);
  } catch (error) {
    logger.error(`[Cache] DELETE error for key "${key}":`, error);
  }
}

/**
 * Cache-first helper: attempts to return a cached value,
 * falling back to the provided fetcher function on cache miss.
 *
 * @param key      - Cache key
 * @param fetcher  - Async function to call on cache miss
 * @param ttl      - TTL in seconds for the cached result
 */
export async function withCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number
): Promise<T> {
  const cached = await getCache<T>(key);
  if (cached !== null) {
    return cached;
  }

  const fresh = await fetcher();
  await setCache(key, fresh, ttl);
  return fresh;
}
