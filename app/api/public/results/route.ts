import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sportId = searchParams.get("sportId");
    const houseId = searchParams.get("houseId");

    const tournament = await db.tournament.findFirst({
      where: { status: { in: ["LIVE", "UPCOMING", "COMPLETED"] } },
      orderBy: { createdAt: "desc" },
    });

    if (!tournament) return NextResponse.json({ results: [] });

    const whereClause: any = { tournamentId: tournament.id, isOfficial: true };

    if (sportId) whereClause.event = { sportId };
    if (houseId) {
      whereClause.OR = [
        { winnerHouseId: houseId },
        { runnerUpHouseId: houseId },
        { thirdHouseId: houseId },
      ];
    }

    const results = await db.result.findMany({
      where: whereClause,
      include: {
        event: { include: { sport: true } },
        winnerHouse: true,
        runnerUpHouse: true,
        thirdHouse: true,
        winnerPlayer: true,
        runnerUpPlayer: true,
        thirdPlayer: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    const sports = await db.sport.findMany({ where: { tournamentId: tournament.id }, select: { id: true, name: true } });
    const houses = await db.house.findMany({ where: { tournamentId: tournament.id }, select: { id: true, name: true } });

    return NextResponse.json({ results, sports, houses });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch results" }, { status: 500 });
  }
}
