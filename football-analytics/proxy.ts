/**
 * middleware.ts
 *
 * Next.js global middleware.
 *
 * Responsibilities:
 *   - Logs all incoming API requests with method, path, and duration.
 *   - Adds response timing headers.
 *   - Skips static asset and Next.js internal paths.
 *
 * NOTE: Middleware runs on every request, including the Edge Runtime.
 * Keep this file lightweight — no heavy imports, no database or Redis calls.
 */

import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { method, nextUrl } = request;
  const start = Date.now();
  const path = nextUrl.pathname;

  // Pass through non-API routes immediately
  if (!path.startsWith("/api/")) {
    return NextResponse.next();
  }

  const response = NextResponse.next();

  // Add processing timestamp header for debugging
  response.headers.set("X-Request-Start", start.toString());

  // Log API requests in development
  if (process.env.NODE_ENV === "development") {
    const duration = Date.now() - start;
    console.log(
      `\x1b[36m[API]\x1b[0m ${method} ${path} — ${duration}ms`
    );
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image  (Next.js image optimization)
     * - favicon.ico
     * - public assets (png, jpg, svg, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
