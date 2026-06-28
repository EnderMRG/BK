// ===== CORE ENTITIES =====

export interface Team {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  country: string;
  founded: number;
  stadium: string;
  coach: string;
  leaguePosition?: number;
  form?: string[]; // ['W','W','D','L','W']
}

export interface Player {
  id: string;
  name: string;
  photo: string;
  position: 'GK' | 'DEF' | 'MID' | 'FWD';
  number: number;
  nationality: string;
  age: number;
  club: string;
  clubLogo: string;
}

export interface League {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  country: string;
  season: string;
}

export interface Match {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  status: 'LIVE' | 'FT' | 'HT' | 'NS' | 'PPD';
  minute?: number;
  competition: League;
  stadium: string;
  referee: string;
  date: string;
  kickoffTime?: string;
}

// ===== STATISTICS =====

export interface PlayerStats {
  goals: number;
  assists: number;
  minutes: number;
  appearances: number;
  yellowCards: number;
  redCards: number;
  shots: number;
  shotsOnTarget: number;
  passAccuracy: number;
  tackles: number;
  dribbles: number;
  duelsWon: number;
  rating?: number;
}

export interface TeamStats {
  wins: number;
  draws: number;
  losses: number;
  goalsScored: number;
  goalsConceded: number;
  cleanSheets: number;
  possession: number;
  passAccuracy: number;
  shots: number;
  corners: number;
  fouls: number;
  yellowCards: number;
  redCards: number;
  homeWins?: number;
  awayWins?: number;
}

export interface MatchStats {
  possession: { home: number; away: number };
  shots: { home: number; away: number };
  shotsOnTarget: { home: number; away: number };
  corners: { home: number; away: number };
  fouls: { home: number; away: number };
  offsides: { home: number; away: number };
  yellowCards: { home: number; away: number };
  redCards: { home: number; away: number };
  passAccuracy: { home: number; away: number };
  saves: { home: number; away: number };
}

// ===== MATCH EVENTS =====

export type EventType = 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION' | 'VAR';

export interface MatchEvent {
  id: string;
  minute: number;
  type: EventType;
  team: 'home' | 'away';
  player: string;
  detail?: string;
}

// ===== STANDINGS =====

export interface StandingRow {
  position: number;
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  form: string[];
}

// ===== LINEUP =====

export interface Lineup {
  formation: string;
  coach: string;
  startingXI: Player[];
  bench: Player[];
}

// ===== CHART DATA =====

export interface MomentumPoint {
  minute: number;
  home: number;
  away: number;
}

export interface FormPoint {
  matchday: string;
  points: number;
  cumulative: number;
}

export interface GoalData {
  team: string;
  goals: number;
  conceded: number;
}

export interface RadarMetric {
  metric: string;
  playerA: number;
  playerB: number;
}

export interface SeasonStats {
  season: string;
  goals: number;
  assists: number;
  appearances: number;
  minutes: number;
}

// ===== SEARCH =====

export type SearchResultType = 'player' | 'team' | 'league' | 'match';

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  image?: string;
}

// ===== LEAGUE LEADERS =====

export interface TopScorer {
  rank: number;
  player: Player;
  goals: number;
  assists: number;
  appearances: number;
}

export interface TopAssist {
  rank: number;
  player: Player;
  assists: number;
  goals: number;
  appearances: number;
}

export interface CleanSheetLeader {
  rank: number;
  player: Player;
  cleanSheets: number;
  appearances: number;
}
