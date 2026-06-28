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
    const teamId = parseInt(id, 10);
    
    if (isNaN(teamId)) {
      throw new NotFoundError("Invalid team ID format");
    }

    const cacheKey = `teams:${teamId}:details`;
    const data = await withCache(
      cacheKey,
      () => APIFootballService.getTeamDetails(teamId),
      CacheTTL.TEAM_PROFILES
    );
    if (!data) {
      throw new NotFoundError("Team not found");
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
