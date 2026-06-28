/**
 * lib/prisma.ts
 *
 * Singleton Prisma Client for use across the application.
 *
 * Prisma 7 requires a driver adapter to be passed to the constructor.
 * For Neon PostgreSQL we use @prisma/adapter-neon which uses the
 * @neondatabase/serverless driver — optimized for serverless environments
 * (Vercel Edge, Node.js functions) without persistent TCP connections.
 *
 * In Next.js development mode, hot-reloading creates new module instances
 * on every reload. Without the singleton pattern, each reload would create a
 * new connection, quickly exhausting Neon's connection limits.
 *
 * The global singleton is reused across hot-reloads in development.
 * In production, the module-level export is sufficient.
 */

import { PrismaClient } from "./generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

// ---------------------------------------------------------------------------
// Global singleton guard (prevents connection pool exhaustion in dev)
// ---------------------------------------------------------------------------

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// ---------------------------------------------------------------------------
// Client Factory
// ---------------------------------------------------------------------------

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    // During build time or before env vars are available, return a lazy client.
    // Real connections will fail at query time with a clear message.
    console.warn(
      "[Prisma] DATABASE_URL is not set. Database queries will fail until this is configured."
    );
  }

  const adapter = new PrismaNeon({
    connectionString: connectionString ?? "",
  });

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
