import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const houseId = searchParams.get("houseId");

    const tournament = await db.tournament.findFirst({
      where: { status: { in: ["LIVE", "UPCOMING", "COMPLETED"] } },
      orderBy: { createdAt: "desc" },
    });

    if (!tournament) return NextResponse.json({ houses: [] });

    if (houseId) {
      const house = await db.house.findUnique({
        where: { id: houseId },
        include: {
          captains: { select: { id: true, name: true, email: true } },
          players: true,
          matchesAsHouseA: { include: { event: { include: { sport: true } }, houseB: true } },
          matchesAsHouseB: { include: { event: { include: { sport: true } }, houseA: true } },
          resultsWon: { include: { event: true } },
          resultsRunnerUp: { include: { event: true } },
          resultsThird: { include: { event: true } },
        },
      });

      if (!house) return NextResponse.json({ error: "House not found" }, { status: 404 });

      return NextResponse.json({ house });
    }

    const houses = await db.house.findMany({
      where: { tournamentId: tournament.id },
      include: {
        captains: { select: { name: true } },
        _count: { select: { players: true } },
      },
      orderBy: { rank: "asc" },
    });

    return NextResponse.json({ houses, tournament });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch houses" }, { status: 500 });
  }
}
