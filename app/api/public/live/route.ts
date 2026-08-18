import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const matchId = searchParams.get("matchId");

    if (matchId) {
      const match = await db.match.findUnique({
        where: { id: matchId },
        include: {
          event: { include: { sport: true } },
          houseA: true,
          houseB: true,
          venue: true,
          umpire: { select: { id: true, name: true } },
          matchScores: { orderBy: { timestamp: "desc" }, take: 20 },
          matchEvents: { orderBy: { timestamp: "desc" }, take: 30 },
        },
      });

      if (!match) {
        return NextResponse.json({ error: "Match not found" }, { status: 404 });
      }

      return NextResponse.json({ match });
    }

    const liveMatches = await db.match.findMany({
      where: { status: "LIVE" },
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
        umpire: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    const upcomingMatches = await db.match.findMany({
      where: { status: { in: ["SCHEDULED", "WARMUP"] } },
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
      take: 5,
    });

    const recentCompleted = await db.match.findMany({
      where: { status: "COMPLETED" },
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 5,
    });

    return NextResponse.json({
      liveMatches,
      upcomingMatches,
      recentCompleted,
    });
  } catch (error) {
    console.error("Public live API error:", error);
    return NextResponse.json({ error: "Failed to fetch live matches" }, { status: 500 });
  }
}
