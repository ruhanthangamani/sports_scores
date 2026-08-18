import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || !["UMPIRE", "ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const tournament = await db.tournament.findFirst({
      where: { status: { in: ["LIVE", "UPCOMING", "COMPLETED"] } },
      orderBy: { createdAt: "desc" },
    });

    if (!tournament) return NextResponse.json({ matches: [], events: [], houses: [], venues: [] });

    const matches = await db.match.findMany({
      where: {
        tournamentId: tournament.id,
        ...(user.role === "UMPIRE" ? { umpireId: user.id } : {}),
      },
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
      },
      orderBy: [{ status: "desc" }, { date: "asc" }, { time: "asc" }],
    });

    const events = await db.event.findMany({
      where: { tournamentId: tournament.id },
      include: { sport: true },
    });

    const houses = await db.house.findMany({
      where: { tournamentId: tournament.id },
      select: { id: true, name: true, shortName: true, color: true },
    });

    const venues = await db.venue.findMany({
      where: { tournamentId: tournament.id },
      select: { id: true, name: true },
    });

    return NextResponse.json({ matches, events, houses, venues, tournament });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch umpire matches" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !["UMPIRE", "ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { eventId, stage, houseAId, houseBId, venueId, date, time, matchNumber } = await req.json();

    if (!eventId || !houseAId || !houseBId) {
      return NextResponse.json({ error: "Event and both participating Houses are required" }, { status: 400 });
    }

    if (houseAId === houseBId) {
      return NextResponse.json({ error: "House A and House B cannot be the same" }, { status: 400 });
    }

    const event = await db.event.findUnique({ where: { id: eventId } });
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    const newMatch = await db.match.create({
      data: {
        tournamentId: event.tournamentId,
        eventId,
        stage: stage || "LEAGUE",
        houseAId,
        houseBId,
        venueId: venueId || null,
        umpireId: user.id,
        matchNumber: matchNumber ? parseInt(matchNumber) : undefined,
        date: date || new Date().toISOString().split("T")[0],
        time: time || "10:00 AM",
        status: "SCHEDULED",
      },
    });

    await logAuditAction({
      tournamentId: event.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "MATCH_CREATED",
      entity: "Match",
      entityId: newMatch.id,
      details: `Umpire ${user.name} created match for ${event.name} (${stage || "LEAGUE"})`,
    });

    return NextResponse.json({ success: true, match: newMatch });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create match" }, { status: 500 });
  }
}
