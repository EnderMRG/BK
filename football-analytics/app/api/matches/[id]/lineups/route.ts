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

    const cacheKey = `matches:${fixtureId}:lineups`;
    const data = await withCache(
      cacheKey,
      () => APIFootballService.getMatchLineups(fixtureId),
      CacheTTL.MATCH_EVENTS // We'll use short cache
    );
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
