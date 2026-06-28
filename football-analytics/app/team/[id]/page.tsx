import { apiClient } from "@/lib/api-client";
import TeamPageClient from "./page-client";
import { notFound } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

async function fetchJSON(url: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const json = await res.json();
  return json.success ? json.data : null;
}

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teamId = parseInt(id, 10);
  if (isNaN(teamId)) notFound();

  const [teamDetails, recentResults, upcomingFixtures] = await Promise.all([
    apiClient.getFDTeam(teamId).catch(() => null),
    fetchJSON(`${API_BASE}/teams/fd/${teamId}/matches?status=FINISHED&limit=8`),
    fetchJSON(`${API_BASE}/teams/fd/${teamId}/matches?status=SCHEDULED,TIMED&limit=5`),
  ]);

  if (!teamDetails) notFound();

  return (
    <TeamPageClient
      teamDetails={teamDetails as any}
      recentResults={recentResults ?? []}
      upcomingFixtures={upcomingFixtures ?? []}
    />
  );
}
