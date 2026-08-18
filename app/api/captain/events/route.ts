import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "CAPTAIN" || !user.houseId) {
      return NextResponse.json({ error: "Unauthorized captain access" }, { status: 403 });
    }

    const house = await db.house.findUnique({
      where: { id: user.houseId },
      include: {
        tournament: true,
        players: { orderBy: { name: "asc" } },
      },
    });

    if (!house) return NextResponse.json({ error: "House not found" }, { status: 404 });

    const deadline = house.tournament.teamEditDeadline;
    const isLocked = deadline ? new Date() > new Date(deadline) : false;

    // Fetch all events for this tournament with sport limits and registrations for this house
    const events = await db.event.findMany({
      where: { tournamentId: house.tournamentId },
      include: {
        sport: true,
        registrations: {
          where: { houseId: house.id },
          include: { player: true },
        },
      },
      orderBy: [{ sport: { name: "asc" } }, { gender: "asc" }],
    });

    const eventSummaries = events.map((evt) => {
      const maxLimit = evt.sport?.maxSquadLimit || evt.participantLimit || 12;
      const registeredCount = evt.registrations.length;
      const remainingSlots = Math.max(0, maxLimit - registeredCount);
      const isFull = registeredCount >= maxLimit;

      return {
        eventId: evt.id,
        eventName: evt.name,
        sportName: evt.sport.name,
        gender: evt.gender,
        type: evt.type,
        maxSquadLimit: maxLimit,
        startingPlayers: evt.sport?.startingPlayers || 5,
        substituteLimit: evt.sport?.substituteLimit || 7,
        registeredCount,
        remainingSlots,
        isFull,
        registeredPlayers: evt.registrations.map((r) => r.player),
        rules: evt.sport?.rules,
      };
    });

    return NextResponse.json({
      house,
      roster: house.players,
      events: eventSummaries,
      isLocked,
    });
  } catch (error) {
    console.error("Captain events API error:", error);
    return NextResponse.json({ error: "Failed to fetch event registrations" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "CAPTAIN" || !user.houseId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const house = await db.house.findUnique({
      where: { id: user.houseId },
      include: { tournament: true },
    });

    if (!house) return NextResponse.json({ error: "House not found" }, { status: 404 });

    const deadline = house.tournament.teamEditDeadline;
    if (deadline && new Date() > new Date(deadline)) {
      return NextResponse.json(
        { error: "Event registration is closed. Deadline has passed." },
        { status: 403 }
      );
    }

    const { eventId, playerId } = await req.json();

    if (!eventId || !playerId) {
      return NextResponse.json({ error: "Event ID and Player ID are required" }, { status: 400 });
    }

    const event = await db.event.findUnique({
      where: { id: eventId },
      include: {
        sport: true,
        registrations: { where: { houseId: house.id } },
      },
    });

    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    const player = await db.player.findUnique({ where: { id: playerId } });
    if (!player || player.houseId !== house.id) {
      return NextResponse.json({ error: "Player not found in your house roster" }, { status: 404 });
    }

    // Gender Eligibility Validation
    if (event.gender !== "MIXED" && player.gender !== event.gender) {
      return NextResponse.json(
        { error: `Ineligible: ${player.name} (${player.gender}) cannot register for ${event.name} (${event.gender} Event)` },
        { status: 400 }
      );
    }

    // Squad Limit Validation
    const maxSquad = event.sport?.maxSquadLimit || 12;
    if (event.registrations.length >= maxSquad) {
      return NextResponse.json(
        { error: `Maximum squad limit reached for ${event.sport.name} (${event.registrations.length} / ${maxSquad}). Cannot register additional players.` },
        { status: 400 }
      );
    }

    // Check Duplicate Event Registration
    const existing = await db.eventRegistration.findFirst({
      where: { eventId, playerId },
    });

    if (existing) {
      return NextResponse.json({ error: `${player.name} is already registered for ${event.name}` }, { status: 400 });
    }

    const reg = await db.eventRegistration.create({
      data: {
        eventId,
        houseId: house.id,
        playerId,
      },
    });

    await logAuditAction({
      tournamentId: house.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "EVENT_PLAYER_REGISTERED",
      entity: "EventRegistration",
      entityId: reg.id,
      details: `Captain ${user.name} registered athlete ${player.name} (${player.playerId}) for ${event.sport.name} — ${event.name}`,
    });

    return NextResponse.json({ success: true, registration: reg });
  } catch (error: any) {
    console.error("Event registration API error:", error);
    return NextResponse.json({ error: error?.message || "Failed to register player for event" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "CAPTAIN" || !user.houseId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const house = await db.house.findUnique({
      where: { id: user.houseId },
      include: { tournament: true },
    });

    if (!house) return NextResponse.json({ error: "House not found" }, { status: 404 });

    const deadline = house.tournament.teamEditDeadline;
    if (deadline && new Date() > new Date(deadline)) {
      return NextResponse.json(
        { error: "Event registration is closed. Deadline has passed." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId");
    const playerId = searchParams.get("playerId");

    if (!eventId || !playerId) {
      return NextResponse.json({ error: "Event ID and Player ID are required" }, { status: 400 });
    }

    await db.eventRegistration.deleteMany({
      where: { eventId, playerId, houseId: house.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to remove player from event" }, { status: 500 });
  }
}
