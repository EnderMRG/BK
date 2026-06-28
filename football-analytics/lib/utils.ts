/**
 * lib/utils.ts
 *
 * Shared utility functions used across the backend and frontend.
 *
 * Keeps Route Handlers and services clean by extracting common
 * transformation and helper logic into reusable functions.
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { NextRequest, NextResponse } from "next/server";
import { type PaginationMeta, type ApiResponse } from "@/types/api";

// ---------------------------------------------------------------------------
// Class Name Merger (used by frontend components + shadcn/ui)
// ---------------------------------------------------------------------------

/**
 * Merges Tailwind CSS class names with conflict resolution.
 * Wraps clsx + tailwind-merge for consistent class handling.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---------------------------------------------------------------------------
// Response Helpers
// ---------------------------------------------------------------------------

/**
 * Creates a standardized successful JSON API response.
 */
export function successResponse<T>(
  data: T,
  options: {
    meta?: PaginationMeta;
    cached?: boolean;
    status?: number;
  } = {}
): NextResponse<ApiResponse<T>> {
  const { meta, cached, status = 200 } = options;
  return NextResponse.json(
    {
      success: true as const,
      data,
      ...(meta && { meta }),
      ...(cached !== undefined && { cached }),
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------

/**
 * Calculates pagination metadata from count + page/limit inputs.
 */
export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number
): PaginationMeta {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

/**
 * Extracts pagination parameters from a NextRequest's search params.
 * Defaults: page=1, limit=20.
 */
export function parsePagination(req: NextRequest): {
  page: number;
  limit: number;
  offset: number;
} {
  const page = Math.max(1, parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, parseInt(req.nextUrl.searchParams.get("limit") ?? "20", 10) || 20)
  );
  return { page, limit, offset: (page - 1) * limit };
}

// ---------------------------------------------------------------------------
// Cache Key Builder
// ---------------------------------------------------------------------------

/**
 * Builds a consistent, namespaced Redis cache key.
 * All undefined/null segments are filtered out.
 *
 * @example buildCacheKey("fixtures", "2024", undefined) → "fixtures:2024"
 */
export function buildCacheKey(
  ...parts: (string | number | undefined | null)[]
): string {
  return parts
    .filter((p): p is string | number => p !== undefined && p !== null)
    .map((p) => String(p).toLowerCase().replace(/\s+/g, "-"))
    .join(":");
}

// ---------------------------------------------------------------------------
// Date Utilities
// ---------------------------------------------------------------------------

/**
 * Returns today's date in "YYYY-MM-DD" format (UTC).
 */
export function todayUTC(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Formats a date string to "YYYY-MM-DD".
 */
export function formatDate(date: string | Date): string {
  return new Date(date).toISOString().split("T")[0];
}

/**
 * Returns the number of days between two dates.
 */
export function daysBetween(from: Date, to: Date): number {
  const ms = Math.abs(to.getTime() - from.getTime());
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

// ---------------------------------------------------------------------------
// String Utilities
// ---------------------------------------------------------------------------

/**
 * Converts a string to a URL-safe slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------------------------------------------------------------------------
// Number Utilities
// ---------------------------------------------------------------------------

/**
 * Returns a number rounded to the specified number of decimal places.
 */
export function round(value: number, decimals = 2): number {
  return Math.round(value * 10 ** decimals) / 10 ** decimals;
}

/**
 * Safely parses a float, returning null if the value is not a valid number.
 */
export function safeFloat(value: unknown): number | null {
  const parsed = parseFloat(String(value));
  return isNaN(parsed) ? null : parsed;
}

/**
 * Safely parses an integer, returning null if the value is not a valid number.
 */
export function safeInt(value: unknown): number | null {
  const parsed = parseInt(String(value), 10);
  return isNaN(parsed) ? null : parsed;
}

// ---------------------------------------------------------------------------
// Error Normalizer
// ---------------------------------------------------------------------------

/**
 * Extracts a readable error message from any unknown thrown value.
 */
export function normalizeErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "An unknown error occurred";
}

// ---------------------------------------------------------------------------
// Request Helpers
// ---------------------------------------------------------------------------

/**
 * Extracts a single query parameter from a NextRequest as a string.
 * Returns undefined if the param is absent or empty.
 */
export function getQueryParam(
  req: NextRequest,
  name: string
): string | undefined {
  const value = req.nextUrl.searchParams.get(name);
  return value !== null && value !== "" ? value : undefined;
}

/**
 * Extracts a numeric query parameter. Returns undefined if absent or invalid.
 */
export function getNumericQueryParam(
  req: NextRequest,
  name: string
): number | undefined {
  const raw = getQueryParam(req, name);
  if (!raw) return undefined;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) ? undefined : parsed;
}
