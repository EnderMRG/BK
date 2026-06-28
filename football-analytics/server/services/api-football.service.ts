/**
 * server/services/api-football.service.ts
 *
 * Business logic service for API-Football.
 *
 * Responsibilities:
 * - Fetch raw live and detailed data using the HTTP client.
 * - Normalize complex raw responses into simple, frontend-friendly domain models.
 */

import * as AF from "@/lib/api-football";
import type {
  NormalizedMatch,
  NormalizedMatchStatistic,
  NormalizedMatchEvent,
  NormalizedLineup,
  NormalizedPlayer,
  NormalizedTeam,
  NormalizedPlayerStatistics,
  NormalizedTeamStatistics,
  NormalizedInjury,
  NormalizedTransfer,
  NormalizedH2H,
  MatchStatus,
} from "@/types/api";

import type {
  APIFootballFixture,
  APIFootballMatchStatistics,
  APIFootballMatchEvent,
  APIFootballLineup,
  APIFootballTeam,
  APIFootballPlayerInfo,
  APIFootballTeamStatistics,
  APIFootballTransfer,
  APIFootballInjury,
} from "@/types/external";

// ---------------------------------------------------------------------------
// Normalization Helpers
// ---------------------------------------------------------------------------

function mapStatus(short: string): MatchStatus {
  const map: Record<string, MatchStatus> = {
    TBD: "SCHEDULED",
    NS: "SCHEDULED",
    "1H": "IN_PLAY",
    HT: "PAUSED",
    "2H": "IN_PLAY",
    ET: "IN_PLAY",
    BT: "PAUSED",
    P: "IN_PLAY",
    SUSP: "SUSPENDED",
    INT: "PAUSED",
    FT: "FINISHED",
    AET: "FINISHED",
    PEN: "FINISHED",
    PST: "POSTPONED",
    CANC: "CANCELLED",
    ABD: "SUSPENDED",
    AWD: "AWARDED",
    WO: "AWARDED",
  };
  return map[short] ?? "SCHEDULED";
}

export function normalizeMatch(raw: APIFootballFixture): NormalizedMatch {
  return {
    id: String(raw.fixture.id),
    competition: {
      id: String(raw.league.id),
      name: raw.league.name,
      logo: raw.league.logo,
    },
    season: String(raw.league.season),
    matchday: parseInt(raw.league.round.replace(/[^\d]/g, ""), 10) || undefined,
    utcDate: raw.fixture.date,
    status: mapStatus(raw.fixture.status.short),
    homeTeam: {
      id: String(raw.teams.home.id),
      name: raw.teams.home.name,
      logo: raw.teams.home.logo,
    },
    awayTeam: {
      id: String(raw.teams.away.id),
      name: raw.teams.away.name,
      logo: raw.teams.away.logo,
    },
    score: {
      winner: raw.teams.home.winner
        ? "HOME_TEAM"
        : raw.teams.away.winner
        ? "AWAY_TEAM"
        : raw.fixture.status.short === "FT"
        ? "DRAW"
        : null,
      fullTime: { home: raw.score.fulltime.home, away: raw.score.fulltime.away },
      halfTime: { home: raw.score.halftime.home, away: raw.score.halftime.away },
      extraTime: { home: raw.score.extratime.home, away: raw.score.extratime.away },
      penalties: { home: raw.score.penalty.home, away: raw.score.penalty.away },
    },
    venue: raw.fixture.venue.name ?? undefined,
    referee: raw.fixture.referee ?? undefined,
  };
}

// ---------------------------------------------------------------------------
// Service Methods
// ---------------------------------------------------------------------------

export async function getLiveMatches(leagueId?: number): Promise<NormalizedMatch[]> {
  const raw = await AF.getLiveFixtures(leagueId);
  return (raw as APIFootballFixture[]).map(normalizeMatch);
}

export async function getMatchDetails(fixtureId: number): Promise<NormalizedMatch | null> {
  const raw = await AF.getFixtureById(fixtureId);
  return raw.length > 0 ? normalizeMatch(raw[0] as APIFootballFixture) : null;
}

export async function getMatchStatistics(fixtureId: number): Promise<NormalizedMatchStatistic[]> {
  const raw = (await AF.getFixtureStatistics(fixtureId)) as APIFootballMatchStatistics[];
  return raw.map((r) => ({
    team: { id: String(r.team.id), name: r.team.name },
    statistics: r.statistics,
  }));
}

export async function getMatchEvents(fixtureId: number): Promise<NormalizedMatchEvent[]> {
  const raw = (await AF.getFixtureEvents(fixtureId)) as APIFootballMatchEvent[];
  return raw.map((r) => ({
    time: r.time.elapsed,
    extraTime: r.time.extra,
    teamId: String(r.team.id),
    teamName: r.team.name,
    player: r.player.name,
    assist: r.assist?.name ?? undefined,
    type: r.type,
    detail: r.detail,
    comments: r.comments,
  }));
}

export async function getMatchLineups(fixtureId: number): Promise<NormalizedLineup[]> {
  const raw = (await AF.getFixtureLineups(fixtureId)) as APIFootballLineup[];
  return raw.map((r) => ({
    team: { id: String(r.team.id), name: r.team.name, logo: r.team.logo },
    formation: r.formation,
    coach: {
      id: r.coach.id ? String(r.coach.id) : undefined,
      name: r.coach.name ?? "Unknown",
      photo: r.coach.photo ?? undefined,
    },
    startXI: r.startXI.map((p) => ({
      id: String(p.player.id),
      name: p.player.name,
      number: p.player.number,
      pos: p.player.pos,
      grid: p.player.grid ?? undefined,
    })),
    substitutes: r.substitutes.map((p) => ({
      id: String(p.player.id),
      name: p.player.name,
      number: p.player.number,
      pos: p.player.pos,
      grid: p.player.grid ?? undefined,
    })),
  }));
}

export async function getTeamDetails(teamId: number): Promise<NormalizedTeam | null> {
  const raw = (await AF.getTeamInfo(teamId)) as APIFootballTeam[];
  if (!raw.length) return null;
  const t = raw[0];
  return {
    id: String(t.team.id),
    name: t.team.name,
    shortName: t.team.code ?? undefined,
    logo: t.team.logo,
    country: t.team.country,
    founded: t.team.founded ?? undefined,
    venue: t.venue.id
      ? {
          id: String(t.venue.id),
          name: t.venue.name ?? "Unknown",
          city: t.venue.city ?? undefined,
          capacity: t.venue.capacity ?? undefined,
          surface: t.venue.surface ?? undefined,
          image: t.venue.image ?? undefined,
        }
      : undefined,
  };
}

export async function getPlayerProfile(playerId: number, season: number): Promise<NormalizedPlayerStatistics | null> {
  const raw = (await AF.getPlayerInfo(playerId, season)) as APIFootballPlayerInfo[];
  if (!raw.length) return null;
  const p = raw[0];
  
  // Aggregate stats across all leagues for the season
  let goals = 0, assists = 0, minutes = 0, appearances = 0;
  
  p.statistics.forEach((s) => {
    goals += s.goals.total ?? 0;
    assists += s.goals.assists ?? 0;
    minutes += s.games.minutes ?? 0;
    appearances += s.games.appearences ?? 0;
  });

  return {
    playerId: String(p.player.id),
    playerName: p.player.name,
    teamId: p.statistics[0] ? String(p.statistics[0].team.id) : "0",
    teamName: p.statistics[0] ? p.statistics[0].team.name : "Unknown",
    season: String(season),
    goals,
    assists,
    minutes,
    appearances,
  };
}
