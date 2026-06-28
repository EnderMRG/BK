import { apiClient } from "@/lib/api-client";
import { notFound } from "next/navigation";
import FDMatchPageClient from "./page-client";

export default async function FDMatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const matchId = parseInt(id, 10);

  if (isNaN(matchId)) notFound();

  try {
    const data = await apiClient.getFDMatch(matchId).catch(() => null);
    if (!data || !data.match) notFound();

    return (
      <FDMatchPageClient
        match={data.match}
        goals={data.goals ?? []}
        bookings={data.bookings ?? []}
        substitutions={data.substitutions ?? []}
        referees={data.referees ?? []}
      />
    );
  } catch {
    notFound();
  }
}
