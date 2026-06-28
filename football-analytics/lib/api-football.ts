/**
 * lib/api-football.ts
 *
 * HTTP client for the API-Football REST API.
 * https://www.api-football.com/documentation-v3
 *
 * Free tier limit: 100 requests / day.
 *
 * Features:
 *   - Typed request/response helpers
 *   - Rate-limit tracking via Redis counter (resets at midnight UTC)
 *   - Exponential backoff retry (3 attempts, 429/5xx retriable)
 *   - Response normalization base
 *   - Consistent error wrapping via ExternalAPIError
 */

import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  AxiosError,
} from "axios";
import { ExternalAPIError, RateLimitError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { redis } from "@/lib/redis";
import type { APIFootballResponse } from "@/types/external";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BASE_URL = "https://v3.football.api-sports.io";
const PROVIDER = "API-Football";
const DAILY_LIMIT = 100;
const RATE_LIMIT_KEY = "api-football:daily-count";
const MAX_RETRIES = 3;

// ---------------------------------------------------------------------------
// Axios Instance
// ---------------------------------------------------------------------------

function createApiFootballClient(): AxiosInstance {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    throw new Error(
      "[APIFootball] Missing API_FOOTBALL_KEY environment variable."
    );
  }

  return axios.create({
    baseURL: BASE_URL,
    timeout: 10_000,
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": "v3.football.api-sports.io",
      "Content-Type": "application/json",
    },
  });
}

// ---------------------------------------------------------------------------
// Rate Limit Tracking
// ---------------------------------------------------------------------------

/**
 * Tracks daily API usage in Redis.
 * Returns the current count before incrementing.
 * Throws RateLimitError if the daily limit has been reached.
 */
async function checkAndIncrementRateLimit(): Promise<void> {
  try {
    const current = await redis.get<number>(RATE_LIMIT_KEY);
    const count = current ?? 0;

    if (count >= DAILY_LIMIT) {
      logger.warn(
        `[APIFootball] Daily rate limit reached (${count}/${DAILY_LIMIT})`
      );
      throw new RateLimitError(PROVIDER);
    }

    // Increment and set TTL to midnight UTC if not already set
    const now = new Date();
    const midnight = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
    );
    const secondsUntilMidnight = Math.floor(
      (midnight.getTime() - now.getTime()) / 1000
    );

    if (current === null) {
      await redis.set(RATE_LIMIT_KEY, 1, { ex: secondsUntilMidnight });
    } else {
      await redis.incr(RATE_LIMIT_KEY);
    }

    logger.debug(
      `[APIFootball] Rate limit: ${count + 1}/${DAILY_LIMIT} (resets in ${secondsUntilMidnight}s)`
    );
  } catch (error) {
    if (error instanceof RateLimitError) throw error;
    // If Redis is unavailable, log a warning but don't block the request
    logger.warn("[APIFootball] Could not check rate limit counter:", error);
  }
}

// ---------------------------------------------------------------------------
// Retry Logic
// ---------------------------------------------------------------------------

/**
 * Returns true if the error code is retriable.
 */
function isRetriable(status?: number): boolean {
  return status !== undefined && (status === 429 || status >= 500);
}

/**
 * Delay helper for exponential backoff.
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Core Request Function
// ---------------------------------------------------------------------------

/**
 * Makes a GET request to the API-Football endpoint with retry logic.
 *
 * @param endpoint  - API path (e.g. "/fixtures", "/players")
 * @param params    - Query parameters
 * @returns         - Typed response array from the `response` field
 */
export async function apiFootballGet<T>(
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T[]> {
  await checkAndIncrementRateLimit();

  const client = createApiFootballClient();
  const config: AxiosRequestConfig = { params };

  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      logger.debug(
        `[APIFootball] GET ${endpoint} (attempt ${attempt}/${MAX_RETRIES})`,
        params
      );

      const response = await client.get<APIFootballResponse<T>>(
        endpoint,
        config
      );

      const data = response.data;

      // API-Football returns errors inside the response body
      if (
        data.errors &&
        (Array.isArray(data.errors)
          ? data.errors.length > 0
          : Object.keys(data.errors).length > 0)
      ) {
        const errorMsg = Array.isArray(data.errors)
          ? data.errors.join(", ")
          : Object.values(data.errors).join(", ");
        throw new ExternalAPIError(PROVIDER, errorMsg, response.status);
      }

      logger.debug(
        `[APIFootball] GET ${endpoint} — ${data.results} result(s)`
      );
      return data.response;
    } catch (error) {
      lastError = error;

      if (error instanceof ExternalAPIError || error instanceof RateLimitError) {
        throw error; // Don't retry known API errors
      }

      const status =
        error instanceof AxiosError ? error.response?.status : undefined;

      if (!isRetriable(status) || attempt === MAX_RETRIES) {
        break;
      }

      const backoff = 2 ** attempt * 500; // 1s, 2s, 4s
      logger.warn(
        `[APIFootball] Retrying ${endpoint} in ${backoff}ms (status: ${status})`
      );
      await delay(backoff);
    }
  }

  const axiosErr = lastError instanceof AxiosError ? lastError : null;
  const status = axiosErr?.response?.status;
  const message =
    axiosErr?.response?.data?.message ??
    axiosErr?.message ??
    "Request failed";

  throw new ExternalAPIError(PROVIDER, message, status);
}

// ---------------------------------------------------------------------------
// Convenience Endpoint Helpers
// ---------------------------------------------------------------------------

/** Retrieves live or today's fixtures. */
export function getLiveFixtures(leagueId?: number) {
  return apiFootballGet<unknown>("/fixtures", {
    live: "all",
    ...(leagueId && { league: leagueId }),
  });
}

/** Retrieves a specific fixture by ID. */
export function getFixtureById(fixtureId: number) {
  return apiFootballGet<unknown>("/fixtures", { id: fixtureId });
}

/** Retrieves fixtures for a team + season. */
export function getTeamFixtures(
  teamId: number,
  season: number,
  next?: number,
  last?: number
) {
  return apiFootballGet<unknown>("/fixtures", {
    team: teamId,
    season,
    ...(next && { next }),
    ...(last && { last }),
  });
}

/** Retrieves match statistics for a fixture. */
export function getFixtureStatistics(fixtureId: number, teamId?: number) {
  return apiFootballGet<unknown>("/fixtures/statistics", {
    fixture: fixtureId,
    ...(teamId && { team: teamId }),
  });
}

/** Retrieves match events for a fixture. */
export function getFixtureEvents(fixtureId: number, teamId?: number) {
  return apiFootballGet<unknown>("/fixtures/events", {
    fixture: fixtureId,
    ...(teamId && { team: teamId }),
  });
}

/** Retrieves lineups for a fixture. */
export function getFixtureLineups(fixtureId: number) {
  return apiFootballGet<unknown>("/fixtures/lineups", { fixture: fixtureId });
}

/** Retrieves player statistics for a fixture. */
export function getFixturePlayerStats(fixtureId: number) {
  return apiFootballGet<unknown>("/fixtures/players", { fixture: fixtureId });
}

/** Retrieves team information. */
export function getTeamInfo(teamId: number) {
  return apiFootballGet<unknown>("/teams", { id: teamId });
}

/** Retrieves team statistics for a league/season. */
export function getTeamStatistics(teamId: number, leagueId: number, season: number) {
  return apiFootballGet<unknown>("/teams/statistics", {
    team: teamId,
    league: leagueId,
    season,
  });
}

/** Retrieves squad for a team. */
export function getTeamSquad(teamId: number) {
  return apiFootballGet<unknown>("/players/squads", { team: teamId });
}

/** Retrieves player information and statistics. */
export function getPlayerInfo(playerId: number, season: number) {
  return apiFootballGet<unknown>("/players", { id: playerId, season });
}

/** Retrieves head-to-head matches between two teams. */
export function getH2H(team1Id: number, team2Id: number, last = 10) {
  return apiFootballGet<unknown>("/fixtures/headtohead", {
    h2h: `${team1Id}-${team2Id}`,
    last,
  });
}

/** Retrieves transfers for a player. */
export function getPlayerTransfers(playerId: number) {
  return apiFootballGet<unknown>("/transfers", { player: playerId });
}

/** Retrieves injuries for a fixture or team. */
export function getInjuries(params: {
  fixture?: number;
  team?: number;
  leagueId?: number;
  season?: number;
}) {
  return apiFootballGet<unknown>("/injuries", {
    ...(params.fixture && { fixture: params.fixture }),
    ...(params.team && { team: params.team }),
    ...(params.leagueId && { league: params.leagueId }),
    ...(params.season && { season: params.season }),
  });
}
