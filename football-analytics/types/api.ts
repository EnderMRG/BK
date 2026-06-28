/**
 * types/api.ts
 *
 * Shared TypeScript types for all API responses.
 *
 * Every Route Handler returns data wrapped in ApiResponse<T>.
 * This provides a consistent envelope that the frontend can rely on,
 * regardless of which external API the data came from.
 */

// ---------------------------------------------------------------------------
// Response Envelopes
// ---------------------------------------------------------------------------

/**
 * Standard success response returned by all Route Handlers.
 */
export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  cached?: boolean;
  timestamp?: string;
}

/**
 * Standard error response returned by handleApiError().
 */
export interface ApiErrorResponse {
  success: false;
  error: string;
  code: string;
  fields?: Record<string, string[]>;
}

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

// ---------------------------------------------------------------------------
// Normalized Domain Types
//
// These are the shapes the frontend receives — normalized from both
// API-Football and football-data.org responses. Never expose raw
// third-party response shapes to the frontend.
// ---------------------------------------------------------------------------

export interface NormalizedCompetition {
  id: string;
  name: string;
  code: string;
  country: string;
  countryCode?: string;
  logo?: string;
  season?: NormalizedSeason;
  currentMatchday?: number;
}

export interface NormalizedSeason {
  id: string | number;
  startDate: string;
  endDate: string;
  currentMatchday?: number;
  winner?: string | null;
}

export interface NormalizedTeam {
  id: string;
  name: string;
  shortName?: string;
  tla?: string;
  crest?: string;
  logo?: string;
  country?: string;
  founded?: number;
  venue?: NormalizedVenue;
  coach?: NormalizedCoach;
}

export interface NormalizedVenue {
  id?: string;
  name: string;
  city?: string;
  capacity?: number;
  surface?: string;
  image?: string;
}

export interface NormalizedCoach {
  id?: string;
  name: string;
  nationality?: string;
  photo?: string;
}

export interface NormalizedPlayer {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  position?: string;
  nationality?: string;
  dateOfBirth?: string;
  age?: number;
  height?: string;
  weight?: string;
  photo?: string;
  shirtNumber?: number;
  team?: Pick<NormalizedTeam, "id" | "name" | "logo">;
}

export interface NormalizedMatch {
  id: string;
  competition: Pick<NormalizedCompetition, "id" | "name" | "logo">;
  season?: string;
  matchday?: number;
  utcDate: string;
  status: MatchStatus;
  stage?: string;
  group?: string;
  homeTeam: MatchTeamRef;
  awayTeam: MatchTeamRef;
  score: NormalizedScore;
  venue?: string;
  referee?: string;
}

export interface MatchTeamRef {
  id: string;
  name: string;
  crest?: string;
  logo?: string;
}

export interface NormalizedScore {
  winner?: "HOME_TEAM" | "AWAY_TEAM" | "DRAW" | null;
  duration?: "REGULAR" | "EXTRA_TIME" | "PENALTY_SHOOTOUT";
  fullTime: { home: number | null; away: number | null };
  halfTime?: { home: number | null; away: number | null };
  extraTime?: { home: number | null; away: number | null };
  penalties?: { home: number | null; away: number | null };
}

export type MatchStatus =
  | "SCHEDULED"
  | "TIMED"
  | "IN_PLAY"
  | "PAUSED"
  | "FINISHED"
  | "POSTPONED"
  | "CANCELLED"
  | "SUSPENDED"
  | "AWARDED";

export interface NormalizedStanding {
  position: number;
  team: Pick<NormalizedTeam, "id" | "name" | "crest">;
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  form?: string;
}

export interface NormalizedMatchStatistic {
  team: Pick<NormalizedTeam, "id" | "name">;
  statistics: Array<{
    type: string;
    value: string | number | null;
  }>;
}

export interface NormalizedLineup {
  team: Pick<NormalizedTeam, "id" | "name" | "logo">;
  formation: string;
  startXI: NormalizedLineupPlayer[];
  substitutes: NormalizedLineupPlayer[];
  coach: NormalizedCoach;
}

export interface NormalizedLineupPlayer {
  id: string;
  name: string;
  number: number;
  pos: string;
  grid?: string;
  captain?: boolean;
  rating?: string | null;
  photo?: string;
}

export interface NormalizedMatchEvent {
  time: number;
  extraTime?: number | null;
  teamId: string;
  teamName: string;
  player?: string;
  assist?: string;
  type: "Goal" | "Card" | "Substitution" | "Var" | string;
  detail?: string;
  comments?: string | null;
}

export interface NormalizedPlayerStatistics {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  season: string | number;
  league?: string;
  appearances?: number;
  lineups?: number;
  minutes?: number;
  goals?: number;
  assists?: number;
  yellowCards?: number;
  redCards?: number;
  shots?: number;
  shotsOnTarget?: number;
  passAccuracy?: number;
  tackles?: number;
  dribbles?: number;
  duelsWon?: number;
  rating?: string;
}

export interface NormalizedTeamStatistics {
  teamId: string;
  teamName: string;
  leagueId: string;
  leagueName: string;
  season: string | number;
  matchesPlayed?: number;
  wins?: number;
  draws?: number;
  losses?: number;
  goalsFor?: number;
  goalsAgainst?: number;
  goalDifference?: number;
  cleanSheets?: number;
  homeWins?: number;
  awayWins?: number;
  averageGoalsFor?: number;
  averageGoalsAgainst?: number;
  possessionAvg?: number;
}

export interface NormalizedTransfer {
  playerId: string;
  playerName: string;
  date?: string;
  type?: string;
  from?: string;
  to?: string;
  fee?: string;
}

export interface NormalizedInjury {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  type?: string;
  reason?: string;
  start?: string;
  end?: string | null;
}

export interface NormalizedH2H {
  homeTeam: Pick<NormalizedTeam, "id" | "name">;
  awayTeam: Pick<NormalizedTeam, "id" | "name">;
  matches: NormalizedMatch[];
  summary: {
    homeWins: number;
    awayWins: number;
    draws: number;
    homeGoals: number;
    awayGoals: number;
  };
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

export type SearchResultType = "team" | "player" | "competition" | "match";

export interface SearchResult {
  type: SearchResultType;
  id: string;
  name: string;
  subtitle?: string;
  image?: string;
  href: string;
}
