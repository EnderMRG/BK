import { NextRequest, NextResponse } from "next/server";
import { FootballDataService } from "@/server/services";
import { handleApiError, ValidationError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

export async function GET(request: NextRequest) {
  try {
    const competition = request.nextUrl.searchParams.get("competition");
    if (!competition) {
      throw new ValidationError("Missing required query parameter: competition (e.g. 'PL')");
    }

    const matchdayStr = request.nextUrl.searchParams.get("matchday");
    const seasonStr = request.nextUrl.searchParams.get("season");
    
    const params: { matchday?: number; season?: number | string } = {};
    if (matchdayStr) params.matchday = parseInt(matchdayStr, 10);
    if (seasonStr) params.season = seasonStr;

    const cacheKey = `fixtures:${competition}:${matchdayStr || "all"}:${seasonStr || "all"}`;
    const data = await withCache(
      cacheKey,
      () => FootballDataService.getFixtures(competition, params),
      CacheTTL.FIXTURES
    );
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
