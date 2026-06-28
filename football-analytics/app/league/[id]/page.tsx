import { apiClient } from "@/lib/api-client";
import LeaguePageClient from "./page-client";
import { notFound } from "next/navigation";

// Map competition codes to their "current" season year
// WC 2026 uses season 2026; club leagues use 2025 (25/26)
const COMPETITION_SEASONS: Record<string, number> = {
  WC: 2026,
  EC: 2024,
};
const DEFAULT_SEASON = 2025; // 25/26 season for club leagues

export default async function LeaguePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ season?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const leagueId = id.toUpperCase();

  // Determine season: URL param overrides, else use competition-specific default
  const defaultSeason = COMPETITION_SEASONS[leagueId] ?? DEFAULT_SEASON;
  const season = sp.season ? parseInt(sp.season, 10) : defaultSeason;

  try {
    const [standings, fixtures, results, competitions] = await Promise.all([
      apiClient.getStandings(leagueId, season).catch(() => []),
      apiClient.getFixtures(leagueId, undefined, season).catch(() => []),
      apiClient.getResults(leagueId, undefined, season).catch(() => []),
      apiClient.getCompetitions().catch(() => []),
    ]);

    const leagueDetails = competitions.find((c) => c.code === leagueId);

    // For tournaments like WC, standings may be empty (group stage) — just show matches
    const hasData = (standings && standings.length > 0) || fixtures.length > 0 || results.length > 0;
    if (!hasData) notFound();

    return (
      <LeaguePageClient
        leagueId={leagueId}
        season={season}
        leagueDetails={leagueDetails as any}
        standings={standings}
        fixtures={fixtures}
        results={results}
        competitions={competitions}
      />
    );
  } catch {
    notFound();
  }
}
