import { NextResponse } from "next/server";
import { FootballDataService } from "@/server/services";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

const TRACKED_COMPETITIONS = ["PL", "PD", "SA", "BL1", "FL1", "CL"];

export async function GET(request: Request) {
  try {
    // Vercel Cron Security (Optional: require a secret header if not run from Vercel)
    const authHeader = request.headers.get("authorization");
    if (
      process.env.NODE_ENV === "production" &&
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    logger.info("[Cron] Starting daily fixtures sync...");
    let matchesSynced = 0;

    for (const code of TRACKED_COMPETITIONS) {
      // Fetch upcoming matches for the competition
      const fixtures = await FootballDataService.getFixtures(code);

      for (const match of fixtures) {
        // Ensure competition exists
        await prisma.competition.upsert({
          where: { id: parseInt(match.competition.id) },
          update: { name: match.competition.name, logo: match.competition.logo },
          create: {
            id: parseInt(match.competition.id),
            name: match.competition.name,
            code: code,
            country: "Unknown",
            logo: match.competition.logo,
          },
        });

        // Ensure Home Team exists
        await prisma.team.upsert({
          where: { id: parseInt(match.homeTeam.id) },
          update: { name: match.homeTeam.name, crest: match.homeTeam.crest },
          create: {
            id: parseInt(match.homeTeam.id),
            name: match.homeTeam.name,
            crest: match.homeTeam.crest,
            competitionId: parseInt(match.competition.id),
          },
        });

        // Ensure Away Team exists
        await prisma.team.upsert({
          where: { id: parseInt(match.awayTeam.id) },
          update: { name: match.awayTeam.name, crest: match.awayTeam.crest },
          create: {
            id: parseInt(match.awayTeam.id),
            name: match.awayTeam.name,
            crest: match.awayTeam.crest,
            competitionId: parseInt(match.competition.id),
          },
        });

        // Upsert Match
        await prisma.match.upsert({
          where: { id: parseInt(match.id) },
          update: {
            status: match.status,
            utcDate: new Date(match.utcDate),
            score: match.score as any,
          },
          create: {
            id: parseInt(match.id),
            competitionId: parseInt(match.competition.id),
            homeTeamId: parseInt(match.homeTeam.id),
            awayTeamId: parseInt(match.awayTeam.id),
            utcDate: new Date(match.utcDate),
            status: match.status,
            stage: match.stage,
            group: match.group,
            score: match.score as any,
            season: match.season,
            matchday: match.matchday,
          },
        });
        matchesSynced++;
      }
    }

    logger.info(`[Cron] Synced ${matchesSynced} upcoming fixtures.`);
    return NextResponse.json({ success: true, synced: matchesSynced });
  } catch (error: any) {
    logger.error("[Cron] Daily fixture sync failed", { error: error.message });
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
