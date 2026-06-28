/**
 * server/services/football-data.service.ts
 *
 * Business logic service for football-data.org.
 *
 * Responsibilities:
 * - Fetch raw data using the HTTP client.
 * - Map raw external shapes (FDCompetition, FDMatch, etc.) to
 *   normalized domain shapes (NormalizedCompetition, NormalizedMatch, etc.).
 * - Provide a clean, type-safe API for Route Handlers.
 */

import * as FD from "@/lib/football-data";
import type {
  NormalizedCompetition,
  NormalizedMatch,
  NormalizedStanding,
  MatchStatus,
} from "@/types/api";
import type {
  FDCompetition,
  FDMatch,
  FDStandingEntry,
} from "@/types/external";

// ---------------------------------------------------------------------------
// Normalization Helpers
// ---------------------------------------------------------------------------

function mapStatus(rawStatus: string): MatchStatus {
  const validStatuses: MatchStatus[] = [
    "SCHEDULED",
    "TIMED",
    "IN_PLAY",
    "PAUSED",
    "FINISHED",
    "POSTPONED",
    "CANCELLED",
    "SUSPENDED",
    "AWARDED",
  ];
  return validStatuses.includes(rawStatus as MatchStatus)
    ? (rawStatus as MatchStatus)
    : "SCHEDULED";
}

function normalizeCompetition(raw: FDCompetition): NormalizedCompetition {
  return {
    id: String(raw.id),
    name: raw.name,
    code: raw.code,
    country: raw.area?.name ?? "Unknown",
    countryCode: raw.area?.code,
    logo: raw.emblem ?? undefined,
    currentMatchday: raw.currentSeason?.currentMatchday ?? undefined,
    season: raw.currentSeason
      ? {
          id: String(raw.currentSeason.id),
          startDate: raw.currentSeason.startDate,
          endDate: raw.currentSeason.endDate,
          currentMatchday: raw.currentSeason.currentMatchday ?? undefined,
          winner: raw.currentSeason.winner?.name,
        }
      : undefined,
  };
}

function normalizeMatch(raw: FDMatch): NormalizedMatch {
  return {
    id: String(raw.id),
    competition: {
      id: String(raw.competition?.id),
      name: raw.competition?.name,
      logo: raw.competition?.emblem,
    },
    season: raw.season ? String(raw.season.id) : undefined,
    matchday: raw.matchday ?? undefined,
    utcDate: raw.utcDate,
    status: mapStatus(raw.status),
    stage: raw.stage,
    group: raw.group ?? undefined,
    homeTeam: {
      id: String(raw.homeTeam?.id),
      name: raw.homeTeam?.name ?? "Unknown",
      crest: raw.homeTeam?.crest,
    },
    awayTeam: {
      id: String(raw.awayTeam?.id),
      name: raw.awayTeam?.name ?? "Unknown",
      crest: raw.awayTeam?.crest,
    },
    score: {
      winner: raw.score?.winner ?? null,
      duration: raw.score?.duration as any ?? "REGULAR",
      fullTime: { home: raw.score?.fullTime?.home ?? null, away: raw.score?.fullTime?.away ?? null },
      halfTime: { home: raw.score?.halfTime?.home ?? null, away: raw.score?.halfTime?.away ?? null },
    },
  };
}

function normalizeStandingEntry(raw: FDStandingEntry): NormalizedStanding {
  return {
    position: raw.position,
    team: {
      id: String(raw.team?.id),
      name: raw.team?.shortName || raw.team?.name || "Unknown",
      crest: raw.team?.crest,
    },
    playedGames: raw.playedGames,
    won: raw.won,
    draw: raw.draw,
    lost: raw.lost,
    points: raw.points,
    goalsFor: raw.goalsFor,
    goalsAgainst: raw.goalsAgainst,
    goalDifference: raw.goalDifference,
    form: raw.form ?? undefined,
  };
}

// ---------------------------------------------------------------------------
// Service Methods
// ---------------------------------------------------------------------------

export async function getCompetitions(): Promise<NormalizedCompetition[]> {
  const raw = await FD.getCompetitions();
  return raw.map(normalizeCompetition);
}

export async function getCompetition(code: string): Promise<NormalizedCompetition> {
  const raw = await FD.getCompetition(code);
  return normalizeCompetition(raw);
}

export async function getFixtures(
  code: string,
  params?: { matchday?: number; season?: string | number }
): Promise<NormalizedMatch[]> {
  // SCHEDULED and TIMED represent future fixtures
  const raw = await FD.getCompetitionMatches(code, {
    ...params,
    status: "SCHEDULED,TIMED",
  });
  return raw.map(normalizeMatch);
}

export async function getResults(
  code: string,
  params?: { matchday?: number; season?: string | number }
): Promise<NormalizedMatch[]> {
  // FINISHED represents completed results
  const raw = await FD.getCompetitionMatches(code, {
    ...params,
    status: "FINISHED",
  });
  return raw.map(normalizeMatch);
}

export async function getStandings(
  code: string,
  season?: string | number
): Promise<NormalizedStanding[]> {
  const raw = await FD.getCompetitionStandings(code, season);
  
  // Usually, a league returns multiple standing tables (e.g. for groups).
  // We typically want the main "TOTAL" table.
  const totalTable = raw.find((s) => s.type === "TOTAL");
  if (!totalTable || !totalTable.table) {
    return [];
  }

  return totalTable.table.map(normalizeStandingEntry);
}

export async function getMatchById(matchId: number): Promise<NormalizedMatch | null> {
  try {
    const raw = await FD.getMatchById(matchId);
    return normalizeMatch(raw);
  } catch {
    return null;
  }
}
