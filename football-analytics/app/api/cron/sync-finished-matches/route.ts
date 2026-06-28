import { NextResponse } from "next/server";
import { APIFootballService } from "@/server/services";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

// We limit to 5 matches per execution to avoid API rate limits (100 req/day for free tier)
const MATCHES_LIMIT = 5;

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (
      process.env.NODE_ENV === "production" &&
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    logger.info("[Cron] Starting finished matches sync...");

    // Find matches that should have finished (utcDate is older than 2 hours ago)
    // but are still marked as SCHEDULED, IN_PLAY, or TIMED in the DB.
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const pendingMatches = await prisma.match.findMany({
      where: {
        utcDate: { lte: twoHoursAgo },
        status: { in: ["SCHEDULED", "IN_PLAY", "TIMED", "PAUSED"] },
      },
      take: MATCHES_LIMIT,
      orderBy: { utcDate: "asc" },
    });

    if (pendingMatches.length === 0) {
      return NextResponse.json({ success: true, message: "No pending matches to process." });
    }

    let processed = 0;

    for (const match of pendingMatches) {
      // 1. Fetch latest details
      const details = await APIFootballService.getMatchDetails(match.id);
      if (!details) continue;

      if (details.status === "FINISHED") {
        // 2. Fetch statistics
        const stats = await APIFootballService.getMatchStatistics(match.id);
        
        // 3. Fetch events
        const events = await APIFootballService.getMatchEvents(match.id);

        // 4. Run database transaction to ensure atomicity
        await prisma.$transaction(async (tx) => {
          // Update Match
          await tx.match.update({
            where: { id: match.id },
            data: {
              status: "FINISHED",
              score: details.score as any,
            },
          });

          // Insert Statistics
          for (const stat of stats) {
            await tx.matchStatistic.upsert({
              where: {
                matchId_teamId: {
                  matchId: match.id,
                  teamId: parseInt(stat.team.id),
                },
              },
              update: { stats: stat.statistics as any },
              create: {
                matchId: match.id,
                teamId: parseInt(stat.team.id),
                stats: stat.statistics as any,
              },
            });
          }

          // Insert Events
          for (const event of events) {
            await tx.matchEvent.create({
              data: {
                matchId: match.id,
                teamId: parseInt(event.teamId),
                timeElapsed: event.time,
                timeExtra: event.extraTime,
                type: event.type,
                detail: event.detail ?? "",
                comments: event.comments,
                // Assuming playerId and assistId could be added later or matched if needed
              },
            });
          }
        });

        processed++;
      } else {
        // Update status only if still postponed or something else
        await prisma.match.update({
          where: { id: match.id },
          data: { status: details.status },
        });
      }
    }

    logger.info(`[Cron] Processed ${processed} finished matches.`);
    return NextResponse.json({ success: true, processed });
  } catch (error: any) {
    logger.error("[Cron] Finished match sync failed", { error: error.message });
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
