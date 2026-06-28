import { NextRequest, NextResponse } from "next/server";
import { APIFootballService } from "@/server/services";
import { handleApiError, NotFoundError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fixtureId = parseInt(id, 10);
    
    if (isNaN(fixtureId)) {
      throw new NotFoundError("Invalid match ID format");
    }

    const cacheKey = `matches:${fixtureId}:details`;
    const data = await withCache(
      cacheKey,
      () => APIFootballService.getMatchDetails(fixtureId),
      CacheTTL.MATCH_EVENTS // We'll just reuse the ~60s/300s TTLs for details. MATCH_EVENTS or MATCH_STATISTICS are 60s. Let's use 300s? Actually I have FIXTURES. No, I need MATCH details. Let's use 300s or 60s. Let's use MATCH_EVENTS.
    );
    if (!data) {
      throw new NotFoundError("Match not found");
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
