import { apiClient } from "@/lib/api-client";
import MatchesPageClient from "./page-client";

const WC_SEASON = 2026;
const CLUB_SEASON = 2025;

const ALL_COMPETITIONS = [
  { code: "WC",  label: "World Cup",       season: WC_SEASON },
  { code: "PL",  label: "Premier League",  season: CLUB_SEASON },
  { code: "CL",  label: "Champions Lg",   season: CLUB_SEASON },
  { code: "BL1", label: "Bundesliga",      season: CLUB_SEASON },
  { code: "PD",  label: "La Liga",         season: CLUB_SEASON },
  { code: "SA",  label: "Serie A",         season: CLUB_SEASON },
  { code: "FL1", label: "Ligue 1",         season: CLUB_SEASON },
];

export default async function MatchesPage() {
  // Fetch live matches + WC & club competition results grouped by date
  const [liveMatches, ...compData] = await Promise.all([
    apiClient.getLiveMatches().catch(() => []),
    ...ALL_COMPETITIONS.map(({ code, season }) =>
      Promise.all([
        apiClient.getResults(code, undefined, season).catch(() => []),
        apiClient.getFixtures(code, undefined, season).catch(() => []),
      ])
    ),
  ]);

  const competitions = ALL_COMPETITIONS.map((comp, i) => {
    const [results, fixtures] = compData[i] as any;
    return {
      ...comp,
      results: (results as any[])
        .filter((m: any) => m.status === "FINISHED")
        .sort((a: any, b: any) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime())
        .slice(0, 20),
      fixtures: (fixtures as any[])
        .filter((m: any) => ["SCHEDULED", "TIMED"].includes(m.status))
        .sort((a: any, b: any) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime())
        .slice(0, 10),
    };
  });

  return (
    <MatchesPageClient
      liveMatches={liveMatches}
      competitions={competitions}
    />
  );
}
