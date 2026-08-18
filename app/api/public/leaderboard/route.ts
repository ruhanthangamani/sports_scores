import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recalculateHouseLeaderboard } from "@/lib/scoringEngine";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sportId = searchParams.get("sportId");

    const tournament = await db.tournament.findFirst({
      where: { status: { in: ["LIVE", "UPCOMING", "COMPLETED"] } },
      orderBy: { createdAt: "desc" },
    });

    if (!tournament) {
      return NextResponse.json({ leaderboard: [], tournament: null });
    }

    if (sportId) {
      // Calculate sport-wise leaderboard
      const results = await db.result.findMany({
        where: { tournamentId: tournament.id, event: { sportId }, isOfficial: true },
        include: { event: true },
      });

      const houses = await db.house.findMany({ where: { tournamentId: tournament.id } });
      const sportScoreMap: Map<string, { houseId: string; name: string; shortName: string; color: string; points: number; gold: number; silver: number; bronze: number }> = new Map();

      houses.forEach((h) => {
        sportScoreMap.set(h.id, {
          houseId: h.id,
          name: h.name,
          shortName: h.shortName,
          color: h.color,
          points: 0,
          gold: 0,
          silver: 0,
          bronze: 0,
        });
      });

      for (const res of results) {
        if (res.winnerHouseId && sportScoreMap.has(res.winnerHouseId)) {
          const item = sportScoreMap.get(res.winnerHouseId)!;
          item.points += res.winnerPoints;
          item.gold += 1;
        }
        if (res.runnerUpHouseId && sportScoreMap.has(res.runnerUpHouseId)) {
          const item = sportScoreMap.get(res.runnerUpHouseId)!;
          item.points += res.runnerUpPoints;
          item.silver += 1;
        }
        if (res.thirdHouseId && sportScoreMap.has(res.thirdHouseId)) {
          const item = sportScoreMap.get(res.thirdHouseId)!;
          item.points += res.thirdPoints;
          item.bronze += 1;
        }
      }

      const sportLeaderboard = Array.from(sportScoreMap.values()).sort((a, b) => b.points - a.points || b.gold - a.gold);

      return NextResponse.json({ leaderboard: sportLeaderboard, tournament });
    }

    const leaderboard = await recalculateHouseLeaderboard(tournament.id);
    const sports = await db.sport.findMany({ where: { tournamentId: tournament.id }, select: { id: true, name: true } });

    return NextResponse.json({ leaderboard, tournament, sports });
  } catch (error) {
    console.error("Public Leaderboard API error:", error);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
