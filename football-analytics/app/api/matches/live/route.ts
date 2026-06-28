import { NextRequest, NextResponse } from "next/server";
import { APIFootballService } from "@/server/services";
import { handleApiError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

export async function GET(request: NextRequest) {
  try {
    const leagueIdStr = request.nextUrl.searchParams.get("leagueId");
    const leagueId = leagueIdStr ? parseInt(leagueIdStr, 10) : undefined;
    
    const cacheKey = `matches:live:${leagueId || "all"}`;
    const data = await withCache(
      cacheKey,
      () => APIFootballService.getLiveMatches(leagueId),
      CacheTTL.LIVE_MATCHES
    );
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
