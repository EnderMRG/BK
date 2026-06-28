import { NextRequest, NextResponse } from "next/server";
import * as FD from "@/lib/football-data";
import { handleApiError, NotFoundError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

/**
 * GET /api/players/fd/[id]
 *
 * Fetches player/person details from football-data.org /persons/{id}.
 * Also fetches their recent matches from /persons/{id}/matches.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const personId = parseInt(id, 10);

    if (isNaN(personId)) {
      throw new NotFoundError("Invalid player ID format");
    }

    const [person, recentMatches] = await Promise.all([
      withCache(
        `players:fd:${personId}:profile`,
        () => FD.getPersonById(personId),
        CacheTTL.PLAYER_PROFILES
      ),
      withCache(
        `players:fd:${personId}:matches`,
        () => FD.getPersonMatches(personId, 10).catch(() => []),
        CacheTTL.RESULTS
      ),
    ]);

    if (!person) {
      throw new NotFoundError("Player not found");
    }

    return NextResponse.json({ success: true, data: { person, recentMatches } });
  } catch (error) {
    return handleApiError(error);
  }
}
