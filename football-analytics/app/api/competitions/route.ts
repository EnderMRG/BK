import { NextRequest, NextResponse } from "next/server";
import { FootballDataService } from "@/server/services";
import { handleApiError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

export async function GET(request: NextRequest) {
  try {
    const data = await withCache(
      "competitions:all",
      () => FootballDataService.getCompetitions(),
      CacheTTL.COMPETITIONS
    );
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
