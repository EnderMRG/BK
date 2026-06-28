import {
  NormalizedMatch,
  NormalizedStanding,
  NormalizedCompetition,
  NormalizedMatchEvent,
  NormalizedMatchStatistic,
  NormalizedLineup,
  NormalizedTeam,
  NormalizedPlayerStatistics
} from "@/types/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export async function fetchApi<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    // Rely on Next.js fetch cache or specify if needed.
    // For now we'll just use the default which caches GET requests unless dynamic functions are used.
    // Our Route Handlers already implement Cache-Aside with Redis, so we can use "no-store" to ensure we hit our Route Handler.
    cache: "no-store", 
  });
  
  if (!res.ok) {
    throw new Error(`API error: ${res.status} on ${endpoint}`);
  }
  
  const json = await res.json();
  if (!json.success) {
    throw new Error(json.error || "Unknown API error");
  }
  
  return json.data as T;
}

export const apiClient = {
  getCompetitions: () => fetchApi<NormalizedCompetition[]>("/competitions"),
  
  getStandings: (competitionId: string, season?: number) => 
    fetchApi<NormalizedStanding[]>(`/competitions/${competitionId}/standings${season ? `?season=${season}` : ""}`),
  
  getLiveMatches: (leagueId?: number) => 
    fetchApi<NormalizedMatch[]>(`/matches/live${leagueId ? `?leagueId=${leagueId}` : ""}`),
  
  getFixtures: (competition: string, matchday?: number, season?: number) => {
    const params = new URLSearchParams({ competition });
    if (matchday) params.append("matchday", matchday.toString());
    if (season) params.append("season", season.toString());
    return fetchApi<NormalizedMatch[]>(`/matches/fixtures?${params.toString()}`);
  },

  getResults: (competition: string, matchday?: number, season?: number) => {
    const params = new URLSearchParams({ competition });
    if (matchday) params.append("matchday", matchday.toString());
    if (season) params.append("season", season.toString());
    return fetchApi<NormalizedMatch[]>(`/matches/results?${params.toString()}`);
  },
  
  getMatchDetails: (matchId: number) => fetchApi<NormalizedMatch>(`/matches/${matchId}`),
  
  /** Fetch match details from football-data.org (use for matches from fixtures/results pages) */
  getFDMatch: (matchId: number) => fetchApi<{
    match: NormalizedMatch;
    goals: any[];
    bookings: any[];
    substitutions: any[];
    referees: any[];
    homeTeam: { id: number; name: string; crest: string };
    awayTeam: { id: number; name: string; crest: string };
  }>(`/matches/fd/${matchId}`),
  
  getMatchStatistics: (matchId: number) => fetchApi<NormalizedMatchStatistic[]>(`/matches/${matchId}/statistics`),
  
  getMatchLineups: (matchId: number) => fetchApi<NormalizedLineup[]>(`/matches/${matchId}/lineups`),
  
  getTeamDetails: (teamId: number) => fetchApi<NormalizedTeam>(`/teams/${teamId}`),

  /** Fetch team details from football-data.org (use for teams from standings/fixtures pages) */
  getFDTeam: (teamId: number) => fetchApi<NormalizedTeam & Record<string, any>>(`/teams/fd/${teamId}`),

  /** Fetch player details from football-data.org by person ID */
  getFDPlayer: (personId: number) => fetchApi<{ person: any; recentMatches: any[] }>(`/players/fd/${personId}`),

  getPlayerProfile: (playerId: number, season: number) => fetchApi<NormalizedPlayerStatistics>(`/players/${playerId}?season=${season}`),
};


