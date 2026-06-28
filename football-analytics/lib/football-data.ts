/**
 * lib/football-data.ts
 *
 * HTTP client for the football-data.org REST API v4.
 * https://www.football-data.org/documentation/quickstart
 *
 * Provides competition, fixture, results, and standings data.
 * Higher free-tier limits than API-Football, so used for all static data.
 *
 * Features:
 *   - Typed request/response helpers
 *   - Exponential backoff retry (3 attempts)
 *   - Consistent error wrapping via ExternalAPIError
 *   - Response shape matches football-data.org v4 API contract
 */

import axios, { type AxiosInstance, AxiosError } from "axios";
import { ExternalAPIError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import type {
  FDCompetition,
  FDMatch,
  FDStandings,
  FDScorer,
  FDTeam,
  FDPerson,
} from "@/types/external";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BASE_URL = "https://api.football-data.org/v4";
const PROVIDER = "football-data.org";
const MAX_RETRIES = 3;

// Supported competition codes for the free tier
export const FREE_TIER_COMPETITIONS = [
  "PL",   // Premier League
  "PD",   // La Liga
  "BL1",  // Bundesliga
  "SA",   // Serie A
  "FL1",  // Ligue 1
  "DED",  // Eredivisie
  "BSA",  // Série A (Brazil)
  "PPL",  // Primeira Liga
  "EL",   // UEFA Europa League
  "ECL",  // UEFA Europa Conference League
  "CLI",  // Copa Libertadores
  "WC",   // FIFA World Cup
  "EC",   // UEFA European Championship
  "CL",   // UEFA Champions League
] as const;

export type CompetitionCode = (typeof FREE_TIER_COMPETITIONS)[number];

// ---------------------------------------------------------------------------
// Axios Instance
// ---------------------------------------------------------------------------

function createFootballDataClient(): AxiosInstance {
  const apiKey = process.env.FOOTBALL_DATA_KEY;
  if (!apiKey) {
    throw new Error(
      "[FootballData] Missing FOOTBALL_DATA_KEY environment variable."
    );
  }

  return axios.create({
    baseURL: BASE_URL,
    timeout: 10_000,
    headers: {
      "X-Auth-Token": apiKey,
      "Content-Type": "application/json",
    },
  });
}

// ---------------------------------------------------------------------------
// Retry Logic
// ---------------------------------------------------------------------------

function isRetriable(status?: number): boolean {
  return status !== undefined && (status === 429 || status >= 500);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Core Request Function
// ---------------------------------------------------------------------------

/**
 * Makes a GET request to the football-data.org endpoint with retry logic.
 *
 * @param path    - API path (e.g. "/competitions/PL")
 * @param params  - Query parameters
 * @returns       - Parsed response body
 */
async function footballDataGet<T>(
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T> {
  const client = createFootballDataClient();
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      logger.debug(
        `[FootballData] GET ${path} (attempt ${attempt}/${MAX_RETRIES})`,
        params
      );

      const response = await client.get<T>(path, { params });
      logger.debug(`[FootballData] GET ${path} — OK`);
      return response.data;
    } catch (error) {
      lastError = error;

      if (error instanceof ExternalAPIError) throw error;

      const status =
        error instanceof AxiosError ? error.response?.status : undefined;

      if (!isRetriable(status) || attempt === MAX_RETRIES) {
        break;
      }

      const backoff = 2 ** attempt * 500;
      logger.warn(
        `[FootballData] Retrying ${path} in ${backoff}ms (status: ${status})`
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

  // football-data.org returns 403 for resources outside the free tier
  if (status === 403) {
    throw new ExternalAPIError(
      PROVIDER,
      "This resource is not available on the free tier. Use a supported competition code.",
      403
    );
  }

  throw new ExternalAPIError(PROVIDER, message, status);
}

// ---------------------------------------------------------------------------
// Competitions
// ---------------------------------------------------------------------------

/**
 * Retrieves all available competitions.
 */
export async function getCompetitions(): Promise<FDCompetition[]> {
  const response = await footballDataGet<{ competitions: FDCompetition[] }>(
    "/competitions"
  );
  return response.competitions;
}

/**
 * Retrieves a single competition by its code (e.g. "PL" for Premier League).
 */
export async function getCompetition(code: string): Promise<FDCompetition> {
  return footballDataGet<FDCompetition>(`/competitions/${code}`);
}

// ---------------------------------------------------------------------------
// Fixtures & Results
// ---------------------------------------------------------------------------

interface FDMatchesResponse {
  count: number;
  filters: Record<string, unknown>;
  resultSet?: {
    count: number;
    competitions: string;
    first: string;
    last: string;
    played: number;
  };
  matches: FDMatch[];
}

/**
 * Retrieves fixtures/results for a competition.
 *
 * @param code      - Competition code (e.g. "PL")
 * @param params    - Optional filters: matchday, season, dateFrom, dateTo, status
 */
export async function getCompetitionMatches(
  code: string,
  params?: {
    matchday?: number;
    season?: string | number;
    dateFrom?: string;
    dateTo?: string;
    status?: string;
  }
): Promise<FDMatch[]> {
  const response = await footballDataGet<FDMatchesResponse>(
    `/competitions/${code}/matches`,
    params as Record<string, string | number | boolean | undefined>
  );
  return response.matches;
}

/**
 * Retrieves all matches for a specific team.
 */
export async function getTeamMatches(
  teamId: number,
  params?: {
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    venue?: "HOME" | "AWAY";
    limit?: number;
  }
): Promise<FDMatch[]> {
  const response = await footballDataGet<FDMatchesResponse>(
    `/teams/${teamId}/matches`,
    params as Record<string, string | number | boolean | undefined>
  );
  return response.matches;
}

// ---------------------------------------------------------------------------
// Standings
// ---------------------------------------------------------------------------

interface FDStandingsResponse {
  filters: Record<string, unknown>;
  area: unknown;
  competition: unknown;
  season: unknown;
  standings: FDStandings[];
}

/**
 * Retrieves current league standings for a competition.
 */
export async function getCompetitionStandings(
  code: string,
  season?: string | number
): Promise<FDStandings[]> {
  const response = await footballDataGet<FDStandingsResponse>(
    `/competitions/${code}/standings`,
    season ? { season: String(season) } : undefined
  );
  return response.standings;
}

// ---------------------------------------------------------------------------
// Top Scorers
// ---------------------------------------------------------------------------

interface FDScorersResponse {
  count: number;
  filters: Record<string, unknown>;
  competition: unknown;
  season: unknown;
  scorers: FDScorer[];
}

/**
 * Retrieves top scorers for a competition/season.
 */
export async function getTopScorers(
  code: string,
  season?: string | number,
  limit = 20
): Promise<FDScorer[]> {
  const response = await footballDataGet<FDScorersResponse>(
    `/competitions/${code}/scorers`,
    { limit, ...(season && { season: String(season) }) }
  );
  return response.scorers;
}

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------

interface FDTeamsResponse {
  count: number;
  filters: Record<string, unknown>;
  competition: unknown;
  season: unknown;
  teams: FDTeam[];
}

/**
 * Retrieves teams in a competition for a season.
 */
export async function getCompetitionTeams(
  code: string,
  season?: string | number
): Promise<FDTeam[]> {
  const response = await footballDataGet<FDTeamsResponse>(
    `/competitions/${code}/teams`,
    season ? { season: String(season) } : undefined
  );
  return response.teams;
}

/**
 * Retrieves a single team's full details.
 */
export async function getTeam(teamId: number): Promise<FDTeam> {
  return footballDataGet<FDTeam>(`/teams/${teamId}`);
}

/**
 * Retrieves a single match by its ID from football-data.org.
 */
export async function getMatchById(matchId: number): Promise<FDMatch> {
  return footballDataGet<FDMatch>(`/matches/${matchId}`);
}

/**
 * Searches for teams by name within a competition.
 * Returns all teams in supported competitions, filtered client-side.
 */
export async function searchTeams(query: string): Promise<FDTeam[]> {
  // football-data.org doesn't have a native search endpoint, so we fetch
  // teams from the most popular leagues and filter by name.
  const competitionCodes = ["PL", "CL", "BL1", "PD", "SA", "FL1", "WC", "EC"];
  const q = query.toLowerCase();
  const results: FDTeam[] = [];
  const seen = new Set<number>();

  await Promise.allSettled(
    competitionCodes.map(async (code) => {
      try {
        const teams = await getCompetitionTeams(code, "2025");
        for (const team of teams) {
          if (!seen.has(team.id) && team.name.toLowerCase().includes(q)) {
            seen.add(team.id);
            results.push(team);
          }
        }
      } catch {
        // Ignore errors for individual competitions
      }
    })
  );

  return results;
}

/**
 * Retrieves a person (player or coach) by ID from football-data.org.
 */
export async function getPersonById(personId: number): Promise<FDPerson> {
  return footballDataGet<FDPerson>(`/persons/${personId}`);
}

/**
 * Retrieves recent matches for a person (player) from football-data.org.
 */
export async function getPersonMatches(personId: number, limit = 10): Promise<FDMatch[]> {
  const response = await footballDataGet<{ matches: FDMatch[] }>(`/persons/${personId}/matches`, {
    limit,
    status: "FINISHED",
  });
  return (response as any).matches ?? [];
}

