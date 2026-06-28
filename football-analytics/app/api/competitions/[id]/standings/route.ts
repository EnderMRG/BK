import { NextRequest, NextResponse } from "next/server";
import { FootballDataService } from "@/server/services";
import { handleApiError, NotFoundError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const season = request.nextUrl.searchParams.get("season") || undefined;
    const cacheKey = `standings:${id}:${season || "current"}`;
    const data = await withCache(
      cacheKey,
      () => FootballDataService.getStandings(id, season),
      CacheTTL.STANDINGS
    );

    if (!data || data.length === 0) {
      throw new NotFoundError("Standings not found for this competition and season.");
    }
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
