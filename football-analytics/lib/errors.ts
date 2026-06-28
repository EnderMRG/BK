/**
 * lib/errors.ts
 *
 * Custom typed error hierarchy and centralized error handler.
 *
 * All Route Handlers wrap their logic in try/catch and pass errors to
 * handleApiError(), which returns a properly-typed NextResponse with the
 * correct HTTP status code and a standardized error envelope.
 *
 * Error classes:
 *   AppError          — base class for all application errors
 *   NotFoundError     — 404: resource not found
 *   ValidationError   — 400: invalid request input
 *   ExternalAPIError  — 502: upstream API failure
 *   RateLimitError    — 429: rate limit exceeded
 *   DatabaseError     — 500: database operation failure
 *   UnauthorizedError — 401: missing or invalid credentials
 */

import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { logger } from "@/lib/logger";
import type { ApiErrorResponse } from "@/types/api";

// ---------------------------------------------------------------------------
// Custom Error Classes
// ---------------------------------------------------------------------------

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode = 500,
    code = "INTERNAL_ERROR",
    isOperational = true
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string | number) {
    const message = id
      ? `${resource} with id "${id}" was not found`
      : `${resource} was not found`;
    super(message, 404, "NOT_FOUND");
  }
}

export class ValidationError extends AppError {
  public readonly fields?: Record<string, string[]>;

  constructor(message: string, fields?: Record<string, string[]>) {
    super(message, 400, "VALIDATION_ERROR");
    this.fields = fields;
  }
}

export class ExternalAPIError extends AppError {
  public readonly provider: string;
  public readonly upstreamStatus?: number;

  constructor(provider: string, message: string, upstreamStatus?: number) {
    super(`[${provider}] ${message}`, 502, "EXTERNAL_API_ERROR");
    this.provider = provider;
    this.upstreamStatus = upstreamStatus;
  }
}

export class RateLimitError extends AppError {
  public readonly provider: string;

  constructor(provider: string) {
    super(
      `Rate limit exceeded for ${provider}. Please try again later.`,
      429,
      "RATE_LIMIT_EXCEEDED"
    );
    this.provider = provider;
  }
}

export class DatabaseError extends AppError {
  constructor(operation: string, cause?: unknown) {
    const causeMessage =
      cause instanceof Error ? cause.message : "Unknown database error";
    super(
      `Database operation "${operation}" failed: ${causeMessage}`,
      500,
      "DATABASE_ERROR"
    );
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(message, 401, "UNAUTHORIZED");
  }
}

// ---------------------------------------------------------------------------
// Centralized Error Handler
// ---------------------------------------------------------------------------

/**
 * Converts any thrown error into a standardized NextResponse.
 * Used at the top level of every Route Handler.
 */
export function handleApiError(error: unknown): NextResponse<ApiErrorResponse> {
  // Zod validation errors
  if (error instanceof ZodError) {
    const fields: Record<string, string[]> = {};
    error.issues.forEach((e: any) => {
      const path = e.path.join(".");
      fields[path] = [...(fields[path] ?? []), e.message];
    });
    logger.warn("[RouteHandler] Validation error", { fields });
    return NextResponse.json(
      {
        success: false,
        error: "Validation failed",
        code: "VALIDATION_ERROR",
        fields,
      },
      { status: 400 }
    );
  }

  // Known operational application errors
  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      logger.error(`[RouteHandler] ${error.code}: ${error.message}`);
    } else {
      logger.warn(`[RouteHandler] ${error.code}: ${error.message}`);
    }

    const body: ApiErrorResponse = {
      success: false,
      error: error.message,
      code: error.code,
    };

    if (error instanceof ValidationError && error.fields) {
      body.fields = error.fields;
    }

    return NextResponse.json(body, { status: error.statusCode });
  }

  // Unknown / unexpected errors
  logger.error("[RouteHandler] Unexpected error", error);
  return NextResponse.json(
    {
      success: false,
      error: "An unexpected error occurred. Please try again later.",
      code: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}
