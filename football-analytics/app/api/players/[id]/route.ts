import { NextRequest, NextResponse } from "next/server";
import { APIFootballService } from "@/server/services";
import { handleApiError, NotFoundError, ValidationError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const playerId = parseInt(id, 10);
    
    if (isNaN(playerId)) {
      throw new NotFoundError("Invalid player ID format");
    }

    const seasonStr = request.nextUrl.searchParams.get("season");
    if (!seasonStr) {
      throw new ValidationError("Missing required query parameter: season (e.g. 2023)");
    }
    
    const season = parseInt(seasonStr, 10);
    if (isNaN(season)) {
      throw new ValidationError("Season must be a valid year");
    }

    const cacheKey = `players:${playerId}:profile:${season}`;
    const data = await withCache(
      cacheKey,
      () => APIFootballService.getPlayerProfile(playerId, season),
      CacheTTL.PLAYER_PROFILES
    );
    if (!data) {
      throw new NotFoundError("Player not found");
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
