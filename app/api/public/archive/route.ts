import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const archivedTournaments = await db.tournament.findMany({
      where: { status: { in: ["COMPLETED", "ARCHIVED"] } },
      include: {
        houses: { orderBy: { rank: "asc" } },
        _count: { select: { matches: true, results: true, players: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tournaments: archivedTournaments });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tournament archive" }, { status: 500 });
  }
}
