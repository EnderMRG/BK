/**
 * lib/redis.ts
 *
 * Upstash Redis client singleton.
 *
 * Upstash Redis uses an HTTP-based protocol rather than a TCP socket.
 * This makes it fully compatible with Vercel serverless and edge functions,
 * which cannot maintain persistent TCP connections.
 *
 * The client is initialized from environment variables and never exposes
 * credentials to the browser.
 */

import { Redis } from "@upstash/redis";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function createRedisClient(): Redis {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error(
      "[Redis] Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN environment variables."
    );
  }

  return new Redis({ url, token });
}

export const redis: Redis =
  globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}
