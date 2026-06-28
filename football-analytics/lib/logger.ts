/**
 * lib/logger.ts
 *
 * Centralized structured logger.
 *
 * - Development: pretty-printed, colorized output for readability.
 * - Production: JSON-structured output for log aggregation (Vercel, Datadog, etc.).
 *
 * Context tags used throughout the codebase:
 *   [RouteHandler]   — Next.js API route handlers
 *   [Service]        — Business logic service classes
 *   [Repository]     — Database access layer
 *   [Cache]          — Redis cache operations
 *   [CronJob]        — Vercel cron job runners
 *   [APIFootball]    — API-Football HTTP client
 *   [FootballData]   — football-data.org HTTP client
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: string;
  data?: unknown;
}

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

// In production, suppress debug logs
const MIN_LEVEL: LogLevel =
  process.env.NODE_ENV === "production" ? "info" : "debug";

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[MIN_LEVEL];
}

function formatDev(entry: LogEntry): string {
  const colors: Record<LogLevel, string> = {
    debug: "\x1b[90m", // grey
    info: "\x1b[36m",  // cyan
    warn: "\x1b[33m",  // yellow
    error: "\x1b[31m", // red
  };
  const reset = "\x1b[0m";
  const color = colors[entry.level];
  const ts = new Date(entry.timestamp).toLocaleTimeString();
  const base = `${color}[${entry.level.toUpperCase()}]${reset} ${ts} ${entry.message}`;
  return entry.data ? `${base}\n${JSON.stringify(entry.data, null, 2)}` : base;
}

function formatProd(entry: LogEntry): string {
  return JSON.stringify(entry);
}

function log(level: LogLevel, message: string, data?: unknown): void {
  if (!shouldLog(level)) return;

  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    data: data ?? undefined,
  };

  const formatted =
    process.env.NODE_ENV === "production"
      ? formatProd(entry)
      : formatDev(entry);

  if (level === "error") {
    console.error(formatted);
  } else if (level === "warn") {
    console.warn(formatted);
  } else {
    console.log(formatted);
  }
}

export const logger = {
  debug: (message: string, data?: unknown) => log("debug", message, data),
  info: (message: string, data?: unknown) => log("info", message, data),
  warn: (message: string, data?: unknown) => log("warn", message, data),
  error: (message: string, data?: unknown) => log("error", message, data),
};
