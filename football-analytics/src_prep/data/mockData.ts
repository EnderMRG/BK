import {
  Team, Player, League, Match, StandingRow, PlayerStats, TeamStats,
  MatchStats, MatchEvent, Lineup, TopScorer, TopAssist, MomentumPoint,
  FormPoint, RadarMetric, SeasonStats, SearchResult, StandingRow as SR
} from '../types';

// ===== LEAGUES =====
export const leagues: League[] = [
  { id: 'pl', name: 'Premier League', shortName: 'EPL', logo: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', country: 'England', season: '2024/25' },
  { id: 'laliga', name: 'La Liga', shortName: 'LaLiga', logo: '🇪🇸', country: 'Spain', season: '2024/25' },
  { id: 'bundesliga', name: 'Bundesliga', shortName: 'BL', logo: '🇩🇪', country: 'Germany', season: '2024/25' },
  { id: 'seriea', name: 'Serie A', shortName: 'SerA', logo: '🇮🇹', country: 'Italy', season: '2024/25' },
  { id: 'ligue1', name: 'Ligue 1', shortName: 'L1', logo: '🇫🇷', country: 'France', season: '2024/25' },
];

// ===== TEAMS =====
export const teams: Team[] = [
  { id: 'mci', name: 'Manchester City', shortName: 'MCI', logo: '🔵', country: 'England', founded: 1880, stadium: 'Etihad Stadium', coach: 'Pep Guardiola', leaguePosition: 1, form: ['W','W','D','W','W'] },
  { id: 'ars', name: 'Arsenal', shortName: 'ARS', logo: '🔴', country: 'England', founded: 1886, stadium: 'Emirates Stadium', coach: 'Mikel Arteta', leaguePosition: 2, form: ['W','W','W','D','W'] },
  { id: 'liv', name: 'Liverpool', shortName: 'LIV', logo: '🔴', country: 'England', founded: 1892, stadium: 'Anfield', coach: 'Arne Slot', leaguePosition: 3, form: ['W','D','W','W','L'] },
  { id: 'che', name: 'Chelsea', shortName: 'CHE', logo: '🔵', country: 'England', founded: 1905, stadium: 'Stamford Bridge', coach: 'Enzo Maresca', leaguePosition: 4, form: ['D','W','L','W','D'] },
  { id: 'mun', name: 'Manchester United', shortName: 'MUN', logo: '🔴', country: 'England', founded: 1878, stadium: 'Old Trafford', coach: 'Ruben Amorim', leaguePosition: 5, form: ['L','W','L','D','W'] },
  { id: 'tot', name: 'Tottenham Hotspur', shortName: 'TOT', logo: '⚪', country: 'England', founded: 1882, stadium: 'Tottenham Hotspur Stadium', coach: 'Ange Postecoglou', leaguePosition: 6, form: ['W','D','D','L','W'] },
  { id: 'rma', name: 'Real Madrid', shortName: 'RMA', logo: '⚪', country: 'Spain', founded: 1902, stadium: 'Santiago Bernabéu', coach: 'Carlo Ancelotti', leaguePosition: 1, form: ['W','W','W','W','D'] },
  { id: 'bar', name: 'FC Barcelona', shortName: 'BAR', logo: '🔵', country: 'Spain', founded: 1899, stadium: 'Spotify Camp Nou', coach: 'Hansi Flick', leaguePosition: 2, form: ['W','W','D','W','W'] },
];

// ===== PLAYERS =====
export const players: Player[] = [
  { id: 'haaland', name: 'Erling Haaland', photo: '/players/haaland.jpg', position: 'FWD', number: 9, nationality: 'Norwegian', age: 24, club: 'Manchester City', clubLogo: '🔵' },
  { id: 'salah', name: 'Mohamed Salah', photo: '/players/salah.jpg', position: 'FWD', number: 11, nationality: 'Egyptian', age: 32, club: 'Liverpool', clubLogo: '🔴' },
  { id: 'saka', name: 'Bukayo Saka', photo: '/players/saka.jpg', position: 'MID', number: 7, nationality: 'English', age: 22, club: 'Arsenal', clubLogo: '🔴' },
  { id: 'bellingham', name: 'Jude Bellingham', photo: '/players/bellingham.jpg', position: 'MID', number: 5, nationality: 'English', age: 21, club: 'Real Madrid', clubLogo: '⚪' },
  { id: 'vinicius', name: 'Vinícius Jr.', photo: '/players/vinicius.jpg', position: 'FWD', number: 7, nationality: 'Brazilian', age: 24, club: 'Real Madrid', clubLogo: '⚪' },
  { id: 'palmer', name: 'Cole Palmer', photo: '/players/palmer.jpg', position: 'MID', number: 20, nationality: 'English', age: 22, club: 'Chelsea', clubLogo: '🔵' },
  { id: 'diaz', name: 'Luis Díaz', photo: '/players/diaz.jpg', position: 'FWD', number: 7, nationality: 'Colombian', age: 27, club: 'Liverpool', clubLogo: '🔴' },
  { id: 'odegaard', name: 'Martin Ødegaard', photo: '/players/odegaard.jpg', position: 'MID', number: 8, nationality: 'Norwegian', age: 26, club: 'Arsenal', clubLogo: '🔴' },
];

// ===== MATCHES =====
export const liveMatches: Match[] = [
  {
    id: 'match-live-1',
    homeTeam: teams[0], awayTeam: teams[1],
    homeScore: 2, awayScore: 1,
    status: 'LIVE', minute: 67,
    competition: leagues[0],
    stadium: 'Etihad Stadium', referee: 'Michael Oliver',
    date: '2025-06-28', kickoffTime: '17:30',
  },
  {
    id: 'match-live-2',
    homeTeam: teams[6], awayTeam: teams[7],
    homeScore: 1, awayScore: 1,
    status: 'HT',
    competition: leagues[1],
    stadium: 'Santiago Bernabéu', referee: 'Mateu Lahoz',
    date: '2025-06-28', kickoffTime: '20:00',
  },
];

export const todaysFixtures: Match[] = [
  {
    id: 'match-fix-1',
    homeTeam: teams[2], awayTeam: teams[3],
    homeScore: 0, awayScore: 0,
    status: 'NS',
    competition: leagues[0],
    stadium: 'Anfield', referee: 'Anthony Taylor',
    date: '2025-06-28', kickoffTime: '20:00',
  },
  {
    id: 'match-fix-2',
    homeTeam: teams[4], awayTeam: teams[5],
    homeScore: 0, awayScore: 0,
    status: 'NS',
    competition: leagues[0],
    stadium: 'Old Trafford', referee: 'Stuart Attwell',
    date: '2025-06-28', kickoffTime: '14:30',
  },
];

export const recentResults: Match[] = [
  {
    id: 'match-res-1',
    homeTeam: teams[1], awayTeam: teams[2],
    homeScore: 3, awayScore: 1,
    status: 'FT',
    competition: leagues[0],
    stadium: 'Emirates Stadium', referee: 'Simon Hooper',
    date: '2025-06-25',
  },
  {
    id: 'match-res-2',
    homeTeam: teams[3], awayTeam: teams[0],
    homeScore: 0, awayScore: 2,
    status: 'FT',
    competition: leagues[0],
    stadium: 'Stamford Bridge', referee: 'Craig Pawson',
    date: '2025-06-24',
  },
  {
    id: 'match-res-3',
    homeTeam: teams[6], awayTeam: teams[7],
    homeScore: 2, awayScore: 2,
    status: 'FT',
    competition: leagues[1],
    stadium: 'Santiago Bernabéu', referee: 'Mateu Lahoz',
    date: '2025-06-23',
  },
];

// ===== STANDINGS =====
export const premierLeagueStandings: StandingRow[] = [
  { position: 1, team: teams[0], played: 32, won: 24, drawn: 5, lost: 3, gf: 79, ga: 31, gd: 48, points: 77, form: ['W','W','D','W','W'] },
  { position: 2, team: teams[1], played: 32, won: 23, drawn: 6, lost: 3, gf: 72, ga: 28, gd: 44, points: 75, form: ['W','W','W','D','W'] },
  { position: 3, team: teams[2], played: 32, won: 22, drawn: 5, lost: 5, gf: 68, ga: 35, gd: 33, points: 71, form: ['W','D','W','W','L'] },
  { position: 4, team: teams[3], played: 32, won: 18, drawn: 7, lost: 7, gf: 62, ga: 42, gd: 20, points: 61, form: ['D','W','L','W','D'] },
  { position: 5, team: teams[4], played: 32, won: 14, drawn: 6, lost: 12, gf: 47, ga: 55, gd: -8, points: 48, form: ['L','W','L','D','W'] },
  { position: 6, team: teams[5], played: 32, won: 13, drawn: 8, lost: 11, gf: 54, ga: 52, gd: 2, points: 47, form: ['W','D','D','L','W'] },
];

// ===== PLAYER STATS =====
export const playerStats: Record<string, PlayerStats> = {
  haaland: { goals: 27, assists: 5, minutes: 2720, appearances: 30, yellowCards: 2, redCards: 0, shots: 98, shotsOnTarget: 58, passAccuracy: 73, tackles: 8, dribbles: 22, duelsWon: 145, rating: 8.4 },
  salah: { goals: 23, assists: 14, minutes: 2880, appearances: 32, yellowCards: 1, redCards: 0, shots: 112, shotsOnTarget: 64, passAccuracy: 81, tackles: 34, dribbles: 87, duelsWon: 201, rating: 8.6 },
  saka: { goals: 16, assists: 12, minutes: 2750, appearances: 31, yellowCards: 3, redCards: 0, shots: 78, shotsOnTarget: 42, passAccuracy: 86, tackles: 41, dribbles: 95, duelsWon: 187, rating: 8.2 },
  bellingham: { goals: 19, assists: 9, minutes: 2900, appearances: 32, yellowCards: 4, redCards: 0, shots: 67, shotsOnTarget: 38, passAccuracy: 88, tackles: 67, dribbles: 78, duelsWon: 223, rating: 8.5 },
  palmer: { goals: 20, assists: 11, minutes: 2650, appearances: 29, yellowCards: 2, redCards: 0, shots: 89, shotsOnTarget: 51, passAccuracy: 84, tackles: 28, dribbles: 71, duelsWon: 154, rating: 8.3 },
};

// ===== TEAM STATS =====
export const teamStats: Record<string, TeamStats> = {
  mci: { wins: 24, draws: 5, losses: 3, goalsScored: 79, goalsConceded: 31, cleanSheets: 14, possession: 62, passAccuracy: 91, shots: 520, corners: 198, fouls: 312, yellowCards: 38, redCards: 2, homeWins: 13, awayWins: 11 },
  ars: { wins: 23, draws: 6, losses: 3, goalsScored: 72, goalsConceded: 28, cleanSheets: 16, possession: 58, passAccuracy: 88, shots: 487, corners: 176, fouls: 298, yellowCards: 42, redCards: 1, homeWins: 12, awayWins: 11 },
  liv: { wins: 22, draws: 5, losses: 5, goalsScored: 68, goalsConceded: 35, cleanSheets: 11, possession: 56, passAccuracy: 86, shots: 461, corners: 165, fouls: 334, yellowCards: 51, redCards: 2, homeWins: 13, awayWins: 9 },
  rma: { wins: 25, draws: 4, losses: 3, goalsScored: 82, goalsConceded: 29, cleanSheets: 15, possession: 55, passAccuracy: 88, shots: 534, corners: 187, fouls: 287, yellowCards: 44, redCards: 1, homeWins: 13, awayWins: 12 },
};

// ===== MATCH STATS =====
export const matchStats: MatchStats = {
  possession: { home: 58, away: 42 },
  shots: { home: 14, away: 8 },
  shotsOnTarget: { home: 7, away: 3 },
  corners: { home: 6, away: 4 },
  fouls: { home: 9, away: 12 },
  offsides: { home: 2, away: 1 },
  yellowCards: { home: 1, away: 2 },
  redCards: { home: 0, away: 0 },
  passAccuracy: { home: 91, away: 83 },
  saves: { home: 3, away: 7 },
};

// ===== MATCH EVENTS =====
export const matchEvents: MatchEvent[] = [
  { id: 'e1', minute: 12, type: 'GOAL', team: 'home', player: 'Erling Haaland', detail: 'Header from corner' },
  { id: 'e2', minute: 28, type: 'YELLOW_CARD', team: 'away', player: 'Thomas Partey', detail: 'Tactical foul' },
  { id: 'e3', minute: 34, type: 'GOAL', team: 'away', player: 'Bukayo Saka', detail: 'Low shot inside box' },
  { id: 'e4', minute: 45, type: 'VAR', team: 'home', player: 'Referee', detail: 'Penalty checked – not given' },
  { id: 'e5', minute: 56, type: 'GOAL', team: 'home', player: 'Phil Foden', detail: 'Volley from edge of box' },
  { id: 'e6', minute: 62, type: 'SUBSTITUTION', team: 'away', player: 'Gabriel Martinelli', detail: 'on for Leandro Trossard' },
  { id: 'e7', minute: 67, type: 'YELLOW_CARD', team: 'home', player: 'Rodri', detail: 'Late challenge' },
];

// ===== LINEUPS =====
export const homeLineup: Lineup = {
  formation: '4-3-3',
  coach: 'Pep Guardiola',
  startingXI: [
    { id: 'ederson', name: 'Ederson', photo: '', position: 'GK', number: 31, nationality: 'Brazilian', age: 30, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'walker', name: 'Kyle Walker', photo: '', position: 'DEF', number: 2, nationality: 'English', age: 34, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'stones', name: 'John Stones', photo: '', position: 'DEF', number: 5, nationality: 'English', age: 29, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'dias', name: 'Rúben Dias', photo: '', position: 'DEF', number: 3, nationality: 'Portuguese', age: 27, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'gvardiol', name: 'Joško Gvardiol', photo: '', position: 'DEF', number: 24, nationality: 'Croatian', age: 22, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'rodri', name: 'Rodri', photo: '', position: 'MID', number: 16, nationality: 'Spanish', age: 28, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'kovacic', name: 'Mateo Kovačić', photo: '', position: 'MID', number: 8, nationality: 'Croatian', age: 30, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'silva', name: 'Bernardo Silva', photo: '', position: 'MID', number: 20, nationality: 'Portuguese', age: 29, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'doku', name: 'Jérémy Doku', photo: '', position: 'FWD', number: 11, nationality: 'Belgian', age: 22, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'haaland', name: 'Erling Haaland', photo: '', position: 'FWD', number: 9, nationality: 'Norwegian', age: 24, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'foden', name: 'Phil Foden', photo: '', position: 'FWD', number: 47, nationality: 'English', age: 24, club: 'Manchester City', clubLogo: '🔵' },
  ],
  bench: [
    { id: 'ortega', name: 'Stefan Ortega', photo: '', position: 'GK', number: 18, nationality: 'German', age: 31, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'akanji', name: 'Manuel Akanji', photo: '', position: 'DEF', number: 25, nationality: 'Swiss', age: 29, club: 'Manchester City', clubLogo: '🔵' },
    { id: 'de_bruyne', name: 'Kevin De Bruyne', photo: '', position: 'MID', number: 17, nationality: 'Belgian', age: 33, club: 'Manchester City', clubLogo: '🔵' },
  ],
};

// ===== MOMENTUM DATA =====
export const momentumData: MomentumPoint[] = [
  { minute: 0, home: 50, away: 50 },
  { minute: 10, home: 58, away: 42 },
  { minute: 12, home: 72, away: 28 }, // goal
  { minute: 20, home: 61, away: 39 },
  { minute: 30, home: 45, away: 55 },
  { minute: 34, home: 40, away: 60 }, // goal
  { minute: 40, home: 52, away: 48 },
  { minute: 45, home: 55, away: 45 },
  { minute: 50, home: 63, away: 37 },
  { minute: 56, home: 74, away: 26 }, // goal
  { minute: 60, home: 65, away: 35 },
  { minute: 67, home: 62, away: 38 },
];

// ===== FORM TREND =====
export const formTrendData: FormPoint[] = [
  { matchday: 'GW1', points: 3, cumulative: 3 },
  { matchday: 'GW2', points: 3, cumulative: 6 },
  { matchday: 'GW3', points: 1, cumulative: 7 },
  { matchday: 'GW4', points: 3, cumulative: 10 },
  { matchday: 'GW5', points: 0, cumulative: 10 },
  { matchday: 'GW6', points: 3, cumulative: 13 },
  { matchday: 'GW7', points: 3, cumulative: 16 },
  { matchday: 'GW8', points: 1, cumulative: 17 },
  { matchday: 'GW9', points: 3, cumulative: 20 },
  { matchday: 'GW10', points: 3, cumulative: 23 },
];

// ===== RADAR DATA =====
export const playerRadarData: RadarMetric[] = [
  { metric: 'Goals', playerA: 90, playerB: 75 },
  { metric: 'Assists', playerA: 55, playerB: 88 },
  { metric: 'Pass Acc.', playerA: 70, playerB: 82 },
  { metric: 'Shots', playerA: 88, playerB: 70 },
  { metric: 'Tackles', playerA: 30, playerB: 75 },
  { metric: 'Dribbles', playerA: 65, playerB: 95 },
];

export const teamRadarData: RadarMetric[] = [
  { metric: 'Goals', playerA: 95, playerB: 88 },
  { metric: 'Possession', playerA: 88, playerB: 75 },
  { metric: 'Pass Acc.', playerA: 91, playerB: 85 },
  { metric: 'Clean Sheets', playerA: 78, playerB: 90 },
  { metric: 'Corners', playerA: 85, playerB: 72 },
  { metric: 'Home Wins', playerA: 92, playerB: 88 },
];

// ===== PREVIOUS SEASONS =====
export const previousSeasons: SeasonStats[] = [
  { season: '2024/25', goals: 27, assists: 5, appearances: 30, minutes: 2720 },
  { season: '2023/24', goals: 36, assists: 8, appearances: 35, minutes: 3100 },
  { season: '2022/23', goals: 52, assists: 9, appearances: 53, minutes: 4600 },
  { season: '2021/22', goals: 29, assists: 6, appearances: 30, minutes: 2550 },
];

// ===== TOP SCORERS =====
export const topScorers: TopScorer[] = [
  { rank: 1, player: players[0], goals: 27, assists: 5, appearances: 30 },
  { rank: 2, player: players[1], goals: 23, assists: 14, appearances: 32 },
  { rank: 3, player: players[5], goals: 20, assists: 11, appearances: 29 },
  { rank: 4, player: players[3], goals: 19, assists: 9, appearances: 32 },
  { rank: 5, player: players[2], goals: 16, assists: 12, appearances: 31 },
];

export const topAssists: TopScorer[] = [
  { rank: 1, player: players[1], goals: 23, assists: 14, appearances: 32 },
  { rank: 2, player: players[2], goals: 16, assists: 12, appearances: 31 },
  { rank: 3, player: players[5], goals: 20, assists: 11, appearances: 29 },
  { rank: 4, player: players[3], goals: 19, assists: 9, appearances: 32 },
  { rank: 5, player: players[0], goals: 27, assists: 5, appearances: 30 },
];

// ===== SEARCH RESULTS =====
export const searchResults: SearchResult[] = [
  { id: 'haaland', type: 'player', title: 'Erling Haaland', subtitle: 'Manchester City · FWD', image: '/players/haaland.jpg' },
  { id: 'salah', type: 'player', title: 'Mohamed Salah', subtitle: 'Liverpool · FWD', image: '/players/salah.jpg' },
  { id: 'mci', type: 'team', title: 'Manchester City', subtitle: 'Premier League · 1st', image: '' },
  { id: 'ars', type: 'team', title: 'Arsenal', subtitle: 'Premier League · 2nd', image: '' },
  { id: 'pl', type: 'league', title: 'Premier League', subtitle: 'England · 2024/25', image: '' },
  { id: 'match-live-1', type: 'match', title: 'Man City vs Arsenal', subtitle: 'LIVE · 67\' · 2–1', image: '' },
];

// ===== GOALS DISTRIBUTION =====
export const goalsDistribution = [
  { period: '0-15\'', home: 8, away: 5 },
  { period: '16-30\'', home: 12, away: 9 },
  { period: '31-45\'', home: 15, away: 11 },
  { period: '46-60\'', home: 11, away: 8 },
  { period: '61-75\'', home: 18, away: 13 },
  { period: '76-90\'', home: 15, away: 10 },
];

// ===== HEAD TO HEAD =====
export const headToHead = {
  homeWins: 12,
  awayWins: 8,
  draws: 5,
  totalMeetings: 25,
  recentMeetings: [
    { date: '2024-04-11', homeTeam: 'Man City', awayTeam: 'Arsenal', score: '0–0' },
    { date: '2024-01-01', homeTeam: 'Arsenal', awayTeam: 'Man City', score: '1–0' },
    { date: '2023-04-26', homeTeam: 'Man City', awayTeam: 'Arsenal', score: '4–1' },
    { date: '2023-01-28', homeTeam: 'Arsenal', awayTeam: 'Man City', score: '3–1' },
    { date: '2022-08-13', homeTeam: 'Man City', awayTeam: 'Arsenal', score: '0–2' },
  ],
};
