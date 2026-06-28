import { NextRequest, NextResponse } from "next/server";
import * as FD from "@/lib/football-data";
import { FootballDataService } from "@/server/services";
import { handleApiError, NotFoundError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

/**
 * GET /api/matches/fd/[id]
 *
 * Fetches match details from football-data.org by match ID.
 * Returns normalized match data PLUS raw events (goals, bookings, substitutions).
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const matchId = parseInt(id, 10);

    if (isNaN(matchId)) {
      throw new NotFoundError("Invalid match ID format");
    }

    const cacheKey = `matches:fd:${matchId}:details`;
    const result = await withCache(
      cacheKey,
      async () => {
        // Fetch raw data to capture goals/bookings/subs
        const [normalized, raw] = await Promise.all([
          FootballDataService.getMatchById(matchId),
          FD.getMatchById(matchId),
        ]);

        if (!normalized) return null;

        return {
          match: normalized,
          // Raw event arrays from football-data.org v4
          goals: raw.goals ?? [],
          bookings: raw.bookings ?? [],
          substitutions: raw.substitutions ?? [],
          referees: raw.referees ?? [],
          homeTeam: {
            id: raw.homeTeam?.id,
            name: raw.homeTeam?.name,
            crest: raw.homeTeam?.crest,
          },
          awayTeam: {
            id: raw.awayTeam?.id,
            name: raw.awayTeam?.name,
            crest: raw.awayTeam?.crest,
          },
        };
      },
      CacheTTL.MATCH_EVENTS
    );

    if (!result) {
      throw new NotFoundError("Match not found");
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
