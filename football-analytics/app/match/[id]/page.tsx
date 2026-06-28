import { apiClient } from "@/lib/api-client";
import MatchPageClient from "./page-client";
import { notFound } from "next/navigation";

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const matchId = parseInt(id, 10);

  if (isNaN(matchId)) {
    notFound();
  }

  try {
    const [matchDetails, matchStats, lineups] = await Promise.all([
      apiClient.getMatchDetails(matchId).catch(() => null),
      apiClient.getMatchStatistics(matchId).catch(() => []),
      apiClient.getMatchLineups(matchId).catch(() => []),
    ]);

    if (!matchDetails) {
      notFound();
    }

    return (
      <MatchPageClient
        match={matchDetails}
        stats={matchStats}
        lineups={lineups}
      />
    );
  } catch (error) {
    notFound();
  }
}
