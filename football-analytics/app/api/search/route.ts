import { NextRequest, NextResponse } from "next/server";
import * as FD from "@/lib/football-data";
import { handleApiError, ValidationError } from "@/lib/errors";
import { withCache, CacheTTL } from "@/lib/cache";

const COMPETITION_META: Record<string, { name: string; country: string }> = {
  PL:  { name: "Premier League",              country: "England" },
  CL:  { name: "UEFA Champions League",       country: "Europe" },
  BL1: { name: "Bundesliga",                  country: "Germany" },
  PD:  { name: "La Liga",                     country: "Spain" },
  SA:  { name: "Serie A",                     country: "Italy" },
  FL1: { name: "Ligue 1",                     country: "France" },
  WC:  { name: "FIFA World Cup",              country: "International" },
  EC:  { name: "UEFA European Championship",  country: "Europe" },
  EL:  { name: "UEFA Europa League",          country: "Europe" },
  ECL: { name: "UEFA Europa Conference League", country: "Europe" },
};

// Season per competition
const COMP_SEASONS: Record<string, string> = {
  WC: "2026", EC: "2024",
};
const DEFAULT_SEASON = "2025";

/**
 * GET /api/search?q=<query>&type=team|league|player
 */
export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
    const typeFilter = request.nextUrl.searchParams.get("type"); // optional

    if (!q || q.length < 2) {
      throw new ValidationError("Query must be at least 2 characters");
    }

    const cacheKey = `search:${q.toLowerCase()}:${typeFilter || "all"}`;

    const data = await withCache(
      cacheKey,
      async () => {
        const lower = q.toLowerCase();
        const results: Array<{
          id: string;
          type: "team" | "league" | "player";
          title: string;
          subtitle: string;
          image?: string;
          href: string;
        }> = [];

        // ── 1. Competitions ────────────────────────────────────────────────
        if (!typeFilter || typeFilter === "league") {
          for (const [code, meta] of Object.entries(COMPETITION_META)) {
            if (
              meta.name.toLowerCase().includes(lower) ||
              code.toLowerCase().includes(lower) ||
              meta.country.toLowerCase().includes(lower)
            ) {
              results.push({
                id: code.toLowerCase(),
                type: "league",
                title: meta.name,
                subtitle: meta.country,
                href: `/league/${code.toLowerCase()}`,
              });
            }
          }
        }

        // ── 2. Teams ──────────────────────────────────────────────────────
        if (!typeFilter || typeFilter === "team") {
          const teamComps = ["WC", "PL", "CL", "BL1", "PD", "SA", "FL1"];
          const seen = new Set<number>();

          await Promise.allSettled(
            teamComps.map(async (code) => {
              const season = COMP_SEASONS[code] ?? DEFAULT_SEASON;
              try {
                const teams = await FD.getCompetitionTeams(code, season);
                for (const team of teams) {
                  if (
                    !seen.has(team.id) &&
                    (team.name.toLowerCase().includes(lower) ||
                      team.shortName?.toLowerCase().includes(lower) ||
                      team.tla?.toLowerCase().includes(lower))
                  ) {
                    seen.add(team.id);
                    results.push({
                      id: String(team.id),
                      type: "team",
                      title: team.name,
                      subtitle: team.area?.name ?? "",
                      image: team.crest ?? undefined,
                      href: `/team/${team.id}`,
                    });
                  }
                }
              } catch {
                // Ignore individual competition failures
              }
            })
          );
        }

        // ── 3. Players (from squad of matched teams) ──────────────────────
        // If query matches a player name, we try to find them from team squads
        // This is approximate — FD doesn't have a native player search endpoint
        if (!typeFilter || typeFilter === "player") {
          const playerComps = ["PL", "BL1", "PD", "WC"];
          const seenPlayers = new Set<number>();

          await Promise.allSettled(
            playerComps.map(async (code) => {
              const season = COMP_SEASONS[code] ?? DEFAULT_SEASON;
              try {
                const teams = await FD.getCompetitionTeams(code, season);
                for (const team of teams) {
                  const squad = (team as any).squad ?? [];
                  for (const player of squad) {
                    if (
                      !seenPlayers.has(player.id) &&
                      player.name?.toLowerCase().includes(lower)
                    ) {
                      seenPlayers.add(player.id);
                      results.push({
                        id: String(player.id),
                        type: "player",
                        title: player.name,
                        subtitle: `${team.name} · ${player.position ?? ""}`,
                        href: `/player/fd/${player.id}`,
                      });
                    }
                  }
                }
              } catch {
                // Ignore
              }
            })
          );
        }

        return results.slice(0, 30);
      },
      CacheTTL.SEARCH
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return handleApiError(error);
  }
}
