import { apiClient } from "@/lib/api-client";
import FDPlayerPageClient from "./page-client";
import { notFound } from "next/navigation";

export default async function FDPlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const personId = parseInt(id, 10);
  if (isNaN(personId)) notFound();

  try {
    const data = await apiClient.getFDPlayer(personId).catch(() => null);
    if (!data) notFound();
    return <FDPlayerPageClient person={data.person} recentMatches={data.recentMatches} />;
  } catch {
    notFound();
  }
}
