import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const sportId = searchParams.get("sportId");
    const houseId = searchParams.get("houseId");
    const venueId = searchParams.get("venueId");
    const status = searchParams.get("status");

    const tournament = await db.tournament.findFirst({
      where: { status: { in: ["LIVE", "UPCOMING", "COMPLETED"] } },
      orderBy: { createdAt: "desc" },
    });

    if (!tournament) return NextResponse.json({ matches: [], sports: [], houses: [], venues: [] });

    const whereClause: any = { tournamentId: tournament.id };

    if (date) whereClause.date = date;
    if (sportId) whereClause.event = { sportId };
    if (venueId) whereClause.venueId = venueId;
    if (status) whereClause.status = status;

    if (houseId) {
      whereClause.OR = [{ houseAId: houseId }, { houseBId: houseId }];
    }

    const matches = await db.match.findMany({
      where: whereClause,
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
        umpire: { select: { name: true } },
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
    });

    const sports = await db.sport.findMany({ where: { tournamentId: tournament.id }, select: { id: true, name: true } });
    const houses = await db.house.findMany({ where: { tournamentId: tournament.id }, select: { id: true, name: true, shortName: true } });
    const venues = await db.venue.findMany({ where: { tournamentId: tournament.id }, select: { id: true, name: true } });

    return NextResponse.json({ matches, sports, houses, venues, tournament });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch schedule" }, { status: 500 });
  }
}
