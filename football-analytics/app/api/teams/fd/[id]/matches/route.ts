import { NextRequest, NextResponse } from "next/server";
import * as FD from "@/lib/football-data";
import { handleApiError, NotFoundError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

/**
 * GET /api/teams/fd/[id]/matches?status=FINISHED&limit=10
 * Fetches recent matches for a team from football-data.org.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const teamId = parseInt(id, 10);
    if (isNaN(teamId)) throw new NotFoundError("Invalid team ID");

    const status = request.nextUrl.searchParams.get("status") || undefined;
    const limit = parseInt(request.nextUrl.searchParams.get("limit") || "10", 10);

    const cacheKey = `teams:fd:${teamId}:matches:${status || "all"}:${limit}`;
    const raw = await withCache(
      cacheKey,
      async () => {
        const matches = await FD.getTeamMatches(teamId, {
          status: status as string | undefined,
          limit,
        });
        return matches.map((m: any) => ({
          id: String(m.id),
          utcDate: m.utcDate,
          status: m.status,
          competition: { id: String(m.competition?.id), name: m.competition?.name, logo: m.competition?.emblem },
          homeTeam: { id: String(m.homeTeam?.id), name: m.homeTeam?.name ?? "Unknown", crest: m.homeTeam?.crest },
          awayTeam: { id: String(m.awayTeam?.id), name: m.awayTeam?.name ?? "Unknown", crest: m.awayTeam?.crest },
          score: {
            winner: m.score?.winner ?? null,
            fullTime: { home: m.score?.fullTime?.home ?? null, away: m.score?.fullTime?.away ?? null },
          },
        }));
      },
      status === "FINISHED" ? CacheTTL.RESULTS : CacheTTL.FIXTURES
    );

    return NextResponse.json({ success: true, data: raw });
  } catch (error) {
    return handleApiError(error);
  }
}
