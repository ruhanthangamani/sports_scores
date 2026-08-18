import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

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

    if (!eventId) {
      return NextResponse.json({ error: "Event ID is required" }, { status: 400 });
    }

    const event = await db.event.findUnique({ where: { id: eventId } });
    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    // Check existing registration
    const existing = await db.eventRegistration.findFirst({
      where: {
        eventId,
        houseId: house.id,
        playerId: playerId || null,
      },
    });

    if (existing) {
      return NextResponse.json({ error: "Already registered for this event" }, { status: 400 });
    }

    const registration = await db.eventRegistration.create({
      data: {
        eventId,
        houseId: house.id,
        playerId: playerId || null,
      },
    });

    await logAuditAction({
      tournamentId: house.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "EVENT_REGISTRATION",
      entity: "EventRegistration",
      entityId: registration.id,
      details: `Captain ${user.name} registered ${house.name} for event ${event.name}`,
    });

    return NextResponse.json({ success: true, registration });
  } catch (error) {
    return NextResponse.json({ error: "Failed to register for event" }, { status: 500 });
  }
}
