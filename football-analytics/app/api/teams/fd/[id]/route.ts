import { NextRequest, NextResponse } from "next/server";
import * as FD from "@/lib/football-data";
import { handleApiError, NotFoundError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";
import type { NormalizedTeam } from "@/types/api";
import type { FDTeam } from "@/types/external";

function normalizeTeam(raw: FDTeam): NormalizedTeam {
  return {
    id: String(raw.id),
    name: raw.name,
    shortName: raw.shortName ?? undefined,
    tla: raw.tla ?? undefined,
    crest: raw.crest ?? undefined,
    country: raw.area?.name ?? undefined,
    founded: raw.founded ?? undefined,
    // Attach squad as extra field for the team page
    ...(raw.squad?.length ? { squad: raw.squad } : {}),
    ...(raw.runningCompetitions?.length ? { runningCompetitions: raw.runningCompetitions } : {}),
    ...(raw.address ? { address: raw.address } : {}),
    ...(raw.website ? { website: raw.website } : {}),
    ...(raw.clubColors ? { clubColors: raw.clubColors } : {}),
    ...(raw.venue ? { venueName: raw.venue } : {}),
  } as NormalizedTeam & Record<string, any>;
}

/**
 * GET /api/teams/fd/[id]
 *
 * Fetches team details from football-data.org by team ID.
 * Includes full squad data.
 */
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

    const cacheKey = `teams:fd:${teamId}:details`;
    const raw = await withCache(
      cacheKey,
      () => FD.getTeam(teamId),
      CacheTTL.TEAM_PROFILES
    );

    if (!raw) {
      throw new NotFoundError("Team not found");
    }

    const data = normalizeTeam(raw);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
