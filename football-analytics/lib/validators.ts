/**
 * lib/validators.ts
 *
 * Shared Zod validation schemas for Route Handler request parameters.
 *
 * All route handlers must validate their inputs through these schemas before
 * passing data to services. This ensures type safety and provides clear,
 * user-friendly error messages when invalid inputs are received.
 *
 * Usage in a Route Handler:
 *   const params = leagueQuerySchema.parse({
 *     id: req.nextUrl.searchParams.get("id"),
 *   });
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Primitive Helpers
// ---------------------------------------------------------------------------

/** Coerces a string to a positive integer. Used for ID parameters. */
const coercedId = z.coerce
  .number()
  .int({ message: "ID must be an integer" })
  .positive("ID must be a positive integer");

/** Coerces a string to a non-negative integer. Used for page numbers. */
const coercedPage = z.coerce
  .number()
  .int()
  .min(1, "Page must be at least 1")
  .default(1);

/** Coerces a string to a limit between 1 and 100. */
const coercedLimit = z.coerce
  .number()
  .int()
  .min(1, "Limit must be at least 1")
  .max(100, "Limit cannot exceed 100")
  .default(20);

/** Season string: 4-digit year or "YYYY-YYYY" format. */
const seasonString = z
  .string()
  .regex(
    /^\d{4}(-\d{4})?$/,
    "Season must be a 4-digit year (e.g. 2024) or range (e.g. 2024-2025)"
  );

// ---------------------------------------------------------------------------
// Pagination Schema
// ---------------------------------------------------------------------------

export const paginationSchema = z.object({
  page: coercedPage,
  limit: coercedLimit,
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// ---------------------------------------------------------------------------
// ID Schemas
// ---------------------------------------------------------------------------

export const leagueIdSchema = z.object({
  id: coercedId,
});

export const teamIdSchema = z.object({
  id: coercedId,
});

export const playerIdSchema = z.object({
  id: coercedId,
});

export const matchIdSchema = z.object({
  id: coercedId,
});

export const fixtureIdSchema = z.object({
  id: coercedId,
});

// ---------------------------------------------------------------------------
// Query Parameter Schemas
// ---------------------------------------------------------------------------

export const seasonSchema = z.object({
  season: seasonString.optional(),
});

export const searchQuerySchema = z.object({
  q: z
    .string()
    .min(2, "Search query must be at least 2 characters")
    .max(100, "Search query cannot exceed 100 characters")
    .trim(),
  type: z.enum(["team", "player", "competition", "match", "all"]).default("all"),
  page: coercedPage,
  limit: coercedLimit,
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;

// ---------------------------------------------------------------------------
// Fixtures Query Schema
// ---------------------------------------------------------------------------

export const fixturesQuerySchema = z.object({
  leagueId: coercedId.optional(),
  teamId: coercedId.optional(),
  season: seasonString.optional(),
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
  matchday: z.coerce.number().int().positive().optional(),
  status: z
    .enum(["SCHEDULED", "IN_PLAY", "FINISHED", "POSTPONED", "CANCELLED"])
    .optional(),
  page: coercedPage,
  limit: coercedLimit,
});

export type FixturesQueryInput = z.infer<typeof fixturesQuerySchema>;

// ---------------------------------------------------------------------------
// Live Matches Schema
// ---------------------------------------------------------------------------

export const liveMatchesQuerySchema = z.object({
  leagueId: coercedId.optional(),
});

export type LiveMatchesQueryInput = z.infer<typeof liveMatchesQuerySchema>;

// ---------------------------------------------------------------------------
// Standings Schema
// ---------------------------------------------------------------------------

export const standingsQuerySchema = z.object({
  season: seasonString.optional(),
  matchday: z.coerce.number().int().positive().optional(),
});

export type StandingsQueryInput = z.infer<typeof standingsQuerySchema>;

// ---------------------------------------------------------------------------
// Team Statistics Schema
// ---------------------------------------------------------------------------

export const teamStatsQuerySchema = z.object({
  leagueId: coercedId,
  season: seasonString,
});

export type TeamStatsQueryInput = z.infer<typeof teamStatsQuerySchema>;

// ---------------------------------------------------------------------------
// Player Statistics Schema
// ---------------------------------------------------------------------------

export const playerStatsQuerySchema = z.object({
  season: seasonString.optional(),
  teamId: coercedId.optional(),
  leagueId: coercedId.optional(),
});

export type PlayerStatsQueryInput = z.infer<typeof playerStatsQuerySchema>;

// ---------------------------------------------------------------------------
// Compare Schema
// ---------------------------------------------------------------------------

export const comparePlayersSchema = z.object({
  player1: coercedId,
  player2: coercedId,
  season: seasonString.optional(),
});

export type ComparePlayersInput = z.infer<typeof comparePlayersSchema>;

export const compareTeamsSchema = z.object({
  team1: coercedId,
  team2: coercedId,
  season: seasonString.optional(),
  leagueId: coercedId.optional(),
});

export type CompareTeamsInput = z.infer<typeof compareTeamsSchema>;

// ---------------------------------------------------------------------------
// Head-to-Head Schema
// ---------------------------------------------------------------------------

export const h2hSchema = z.object({
  h2h: z.string().regex(/^\d+-\d+$/, "h2h must be in format 'teamId1-teamId2'"),
  last: z.coerce.number().int().min(1).max(50).default(10),
});

export type H2HInput = z.infer<typeof h2hSchema>;

// ---------------------------------------------------------------------------
// Analytics Schema
// ---------------------------------------------------------------------------

export const analyticsQuerySchema = z.object({
  leagueId: coercedId.optional(),
  teamId: coercedId.optional(),
  season: seasonString.optional(),
  type: z
    .enum([
      "team-form",
      "win-percentage",
      "home-away",
      "goals-per-match",
      "goals-conceded",
      "league-stats",
      "player-trends",
    ])
    .optional(),
});

export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
