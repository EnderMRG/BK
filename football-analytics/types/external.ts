/**
 * types/external.ts
 *
 * Raw response type definitions for external APIs.
 *
 * IMPORTANT: These types represent the raw shapes returned by API-Football
 * and football-data.org. They are ONLY used in the service layer for
 * parsing and normalization. They must NEVER be returned directly to
 * the frontend — always normalize to types/api.ts shapes first.
 */

// ===========================================================================
// API-Football Raw Types
// https://www.api-football.com/documentation-v3
// ===========================================================================

export interface APIFootballResponse<T> {
  get: string;
  parameters: Record<string, string | number>;
  errors: string[] | Record<string, string>;
  results: number;
  paging: {
    current: number;
    total: number;
  };
  response: T[];
}

// ---------------------------------------------------------------------------
// Fixtures / Matches
// ---------------------------------------------------------------------------

export interface APIFootballFixture {
  fixture: {
    id: number;
    referee: string | null;
    timezone: string;
    date: string;
    timestamp: number;
    periods: { first: number | null; second: number | null };
    venue: { id: number | null; name: string | null; city: string | null };
    status: { long: string; short: string; elapsed: number | null };
  };
  league: {
    id: number;
    name: string;
    country: string;
    logo: string;
    flag: string | null;
    season: number;
    round: string;
  };
  teams: {
    home: APIFootballTeamRef;
    away: APIFootballTeamRef;
  };
  goals: { home: number | null; away: number | null };
  score: {
    halftime: { home: number | null; away: number | null };
    fulltime: { home: number | null; away: number | null };
    extratime: { home: number | null; away: number | null };
    penalty: { home: number | null; away: number | null };
  };
}

export interface APIFootballTeamRef {
  id: number;
  name: string;
  logo: string;
  winner: boolean | null;
}

// ---------------------------------------------------------------------------
// Match Statistics
// ---------------------------------------------------------------------------

export interface APIFootballMatchStatistics {
  team: APIFootballTeamRef;
  statistics: Array<{
    type: string;
    value: string | number | null;
  }>;
}

// ---------------------------------------------------------------------------
// Match Events
// ---------------------------------------------------------------------------

export interface APIFootballMatchEvent {
  time: { elapsed: number; extra: number | null };
  team: { id: number; name: string; logo: string };
  player: { id: number; name: string };
  assist: { id: number | null; name: string | null };
  type: string;
  detail: string;
  comments: string | null;
}

// ---------------------------------------------------------------------------
// Lineups
// ---------------------------------------------------------------------------

export interface APIFootballLineup {
  team: {
    id: number;
    name: string;
    logo: string;
    colors: {
      player: { primary: string; number: string; border: string };
      goalkeeper: { primary: string; number: string; border: string };
    } | null;
  };
  coach: { id: number | null; name: string | null; photo: string | null };
  formation: string;
  startXI: Array<{ player: APIFootballLineupPlayer }>;
  substitutes: Array<{ player: APIFootballLineupPlayer }>;
}

export interface APIFootballLineupPlayer {
  id: number;
  name: string;
  number: number;
  pos: string;
  grid: string | null;
}

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------

export interface APIFootballTeam {
  team: {
    id: number;
    name: string;
    code: string | null;
    country: string;
    founded: number | null;
    national: boolean;
    logo: string;
  };
  venue: {
    id: number | null;
    name: string | null;
    address: string | null;
    city: string | null;
    capacity: number | null;
    surface: string | null;
    image: string | null;
  };
}

// ---------------------------------------------------------------------------
// Team Statistics
// ---------------------------------------------------------------------------

export interface APIFootballTeamStatistics {
  league: { id: number; name: string; country: string; logo: string; season: number };
  team: { id: number; name: string; logo: string };
  form: string;
  fixtures: {
    played: { home: number; away: number; total: number };
    wins: { home: number; away: number; total: number };
    draws: { home: number; away: number; total: number };
    loses: { home: number; away: number; total: number };
  };
  goals: {
    for: { average: { home: string; away: string; total: string }; total: { home: number; away: number; total: number } };
    against: { average: { home: string; away: string; total: string }; total: { home: number; away: number; total: number } };
  };
  clean_sheet: { home: number; away: number; total: number };
  failed_to_score: { home: number; away: number; total: number };
}

// ---------------------------------------------------------------------------
// Players
// ---------------------------------------------------------------------------

export interface APIFootballPlayerInfo {
  player: {
    id: number;
    name: string;
    firstname: string;
    lastname: string;
    age: number;
    birth: { date: string; place: string | null; country: string | null };
    nationality: string;
    height: string | null;
    weight: string | null;
    injured: boolean;
    photo: string;
  };
  statistics: APIFootballPlayerSeasonStats[];
}

export interface APIFootballPlayerSeasonStats {
  team: { id: number; name: string; logo: string };
  league: { id: number; name: string; country: string; logo: string; season: number };
  games: {
    appearences: number | null;
    lineups: number | null;
    minutes: number | null;
    number: number | null;
    position: string | null;
    rating: string | null;
    captain: boolean;
  };
  goals: { total: number | null; conceded: number | null; assists: number | null; saves: number | null };
  shots: { total: number | null; on: number | null };
  passes: { total: number | null; key: number | null; accuracy: string | null };
  tackles: { total: number | null; blocks: number | null; interceptions: number | null };
  duels: { total: number | null; won: number | null };
  dribbles: { attempts: number | null; success: number | null; past: number | null };
  fouls: { drawn: number | null; committed: number | null };
  cards: { yellow: number; yellowred: number; red: number };
  penalty: { won: number | null; commited: number | null; scored: number | null; missed: number | null; saved: number | null };
}

// ---------------------------------------------------------------------------
// Transfers
// ---------------------------------------------------------------------------

export interface APIFootballTransfer {
  player: { id: number; name: string };
  update: string;
  transfers: Array<{
    date: string;
    type: string;
    teams: {
      in: { id: number; name: string; logo: string };
      out: { id: number; name: string; logo: string };
    };
  }>;
}

// ---------------------------------------------------------------------------
// Injuries
// ---------------------------------------------------------------------------

export interface APIFootballInjury {
  player: { id: number; name: string; photo: string; type: string; reason: string };
  team: { id: number; name: string; logo: string };
  fixture: { id: number; timezone: string; date: string; timestamp: number };
  league: { id: number; season: number; name: string; country: string; logo: string };
}

// ===========================================================================
// football-data.org Raw Types
// https://www.football-data.org/documentation/quickstart
// ===========================================================================

export interface FDCompetition {
  id: number;
  name: string;
  code: string;
  type: string;
  emblem: string | null;
  area: FDArea;
  currentSeason: FDSeason | null;
  numberOfAvailableSeasons: number;
  lastUpdated: string;
}

export interface FDArea {
  id: number;
  name: string;
  code: string;
  flag: string | null;
}

export interface FDSeason {
  id: number;
  startDate: string;
  endDate: string;
  currentMatchday: number | null;
  winner: { id: number; name: string; crest: string } | null;
}

export interface FDTeam {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
  address: string;
  website: string | null;
  founded: number | null;
  clubColors: string | null;
  venue: string | null;
  runningCompetitions: Array<{ id: number; name: string; code: string; type: string; emblem: string }>;
  area: FDArea;
  squad: FDSquadMember[];
  staff: FDStaffMember[];
  lastUpdated: string;
}

export interface FDSquadMember {
  id: number;
  name: string;
  position: string;
  dateOfBirth: string;
  nationality: string;
  marketValue: number | null;
  contract: { start: string; until: string } | null;
}

export interface FDStaffMember {
  id: number;
  name: string;
  dateOfBirth: string | null;
  nationality: string | null;
  contract: { start: string; until: string } | null;
}

export interface FDMatchEvent {
  minute: number;
  injuryTime?: number | null;
  type: string; // "GOAL" | "YELLOW_CARD" | "RED_CARD" | "YELLOW_RED_CARD" | "SUBSTITUTION" | "PENALTY"
  team: { id: number; name: string } | null;
  player: { id: number; name: string } | null;
  // For goals
  scorer?: { id: number; name: string } | null;
  assist?: { id: number; name: string } | null;
  // For substitutions
  playerOut?: { id: number; name: string } | null;
  playerIn?: { id: number; name: string } | null;
  // For cards
  card?: "YELLOW_CARD" | "RED_CARD" | "YELLOW_RED_CARD";
}

export interface FDMatch {
  id: number;
  utcDate: string;
  status: string;
  matchday: number | null;
  stage: string;
  group: string | null;
  lastUpdated: string;
  homeTeam: FDMatchTeamRef;
  awayTeam: FDMatchTeamRef;
  score: FDScore;
  odds: unknown;
  referees: Array<{ id: number; name: string; type: string; nationality: string | null }>;
  competition: { id: number; name: string; code: string; type: string; emblem: string };
  season: FDSeason;
  area: FDArea;
  // Match events (available for individual match endpoint)
  goals?: FDMatchEvent[];
  bookings?: FDMatchEvent[];
  substitutions?: FDMatchEvent[];
}


export interface FDMatchTeamRef {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
}

export interface FDScore {
  winner: "HOME_TEAM" | "AWAY_TEAM" | "DRAW" | null;
  duration: "REGULAR" | "EXTRA_TIME" | "PENALTY_SHOOTOUT";
  fullTime: { home: number | null; away: number | null };
  halfTime: { home: number | null; away: number | null };
  extraTime?: { home: number | null; away: number | null };
  penalties?: { home: number | null; away: number | null };
}

export interface FDStandings {
  stage: string;
  type: string;
  group: string | null;
  table: FDStandingEntry[];
}

export interface FDStandingEntry {
  position: number;
  team: { id: number; name: string; shortName: string; tla: string; crest: string };
  playedGames: number;
  form: string | null;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface FDPerson {
  id: number;
  name: string;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string | null;
  nationality: string | null;
  section: string | null; // 'Coach' | 'Player'
  position: string | null;
  shirtNumber: number | null;
  lastUpdated: string;
  currentTeam?: {
    id: number;
    name: string;
    shortName: string;
    tla: string;
    crest: string;
    contract?: { start: string; until: string } | null;
  } | null;
}

export interface FDScorer {
  player: {
    id: number;
    name: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    nationality: string;
    position: string;
    shirtNumber: number | null;
    lastUpdated: string;
  };
  team: { id: number; name: string; shortName: string; tla: string; crest: string };
  playedMatches: number;
  goals: number;
  assists: number | null;
  penalties: number | null;
}
