import { apiClient } from "@/lib/api-client";
import HomePageClient from "./page-client";

const FEATURED_COMPETITIONS = [
  { code: "PL",  label: "EPL",        name: "Premier League"     },
  { code: "CL",  label: "UCL",        name: "Champions League"   },
  { code: "BL1", label: "Bundesliga", name: "Bundesliga"         },
  { code: "PD",  label: "La Liga",    name: "La Liga"            },
  { code: "SA",  label: "Serie A",    name: "Serie A"            },
  { code: "FL1", label: "Ligue 1",    name: "Ligue 1"            },
];

const CLUB_SEASON = 2025;   // 2025/26 season
const WC_SEASON   = 2026;   // FIFA World Cup 2026

export default async function HomePage() {
  // Fetch live matches (all), PL standings, and WC data in parallel
  const [liveMatches, plStandings, wcResults, wcFixtures] = await Promise.all([
    apiClient.getLiveMatches().catch(() => []),
    apiClient.getStandings("PL", CLUB_SEASON).catch(() => []),
    apiClient.getResults("WC", undefined, WC_SEASON).catch(() => []),
    apiClient.getFixtures("WC", undefined, WC_SEASON).catch(() => []),
  ]);


  // Fetch club competition data in parallel
  const competitionData = await Promise.allSettled(
    FEATURED_COMPETITIONS.map(async (comp) => {
      const [fixtures, results] = await Promise.all([
        apiClient.getFixtures(comp.code, undefined, CLUB_SEASON).catch(() => []),
        apiClient.getResults(comp.code, undefined, CLUB_SEASON).catch(() => []),
      ]);
      return {
        ...comp,
        fixtures: fixtures.slice(0, 6),
        results: results.slice(0, 6),
      };
    })
  );

  const competitions = competitionData
    .filter(r => r.status === "fulfilled")
    .map(r => (r as PromiseFulfilledResult<any>).value)
    .filter(c => c.fixtures.length > 0 || c.results.length > 0);

  return (
    <HomePageClient
      liveMatches={liveMatches.slice(0, 3)}
      premierLeagueStandings={plStandings}
      competitions={competitions}
      season={CLUB_SEASON}
      wcResults={wcResults
        .filter(m => m.status === 'FINISHED')
        .sort((a, b) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime())
        .slice(0, 16)}
      wcFixtures={wcFixtures
        .filter(m => ['SCHEDULED','TIMED'].includes(m.status))
        .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime())
        .slice(0, 8)}
    />
  );
}
