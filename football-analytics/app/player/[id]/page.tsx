import { apiClient } from "@/lib/api-client";
import PlayerPageClient from "./page-client";
import { notFound } from "next/navigation";

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const playerId = parseInt(id, 10);

  if (isNaN(playerId)) {
    notFound();
  }

  try {
    const currentSeason = 2024; // Assuming 2024 season
    const playerDetails = await apiClient.getPlayerProfile(playerId, currentSeason);

    if (!playerDetails) {
      notFound();
    }

    return (
      <PlayerPageClient
        playerDetails={playerDetails}
      />
    );
  } catch (error) {
    notFound();
  }
}
