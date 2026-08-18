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

    return NextResponse.json({
      house,
      players: house.players,
      isLocked,
      deadline,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch master roster" }, { status: 500 });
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
        { error: "Team details editing is closed. Deadline has passed." },
        { status: 403 }
      );
    }

    const { name, playerId, gender, position, jerseyNumber, dateOfBirth } = await req.json();

    if (!name || !playerId || !gender) {
      return NextResponse.json({ error: "Full Name, Player/Student ID, and Gender are required" }, { status: 400 });
    }

    // Check duplicate Player ID in this tournament
    const existing = await db.player.findFirst({
      where: { tournamentId: house.tournamentId, playerId: playerId.trim() },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Player ID ${playerId} is already registered under ${existing.name}` },
        { status: 400 }
      );
    }

    const newPlayer = await db.player.create({
      data: {
        tournamentId: house.tournamentId,
        houseId: house.id,
        name: name.trim(),
        playerId: playerId.trim(),
        gender,
        position: position || null,
        jerseyNumber: jerseyNumber ? jerseyNumber.toString() : null,
        dateOfBirth: dateOfBirth || null,
        registrationStatus: "APPROVED",
      },
    });

    await logAuditAction({
      tournamentId: house.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "MASTER_PLAYER_CREATED",
      entity: "Player",
      entityId: newPlayer.id,
      details: `Captain ${user.name} added master athlete profile for ${name} (${playerId}) to ${house.name}`,
    });

    return NextResponse.json({ success: true, player: newPlayer });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add master player profile" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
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
        { error: "Team details editing is closed. Deadline has passed." },
        { status: 403 }
      );
    }

    const { id, name, position, jerseyNumber, dateOfBirth } = await req.json();

    const existing = await db.player.findUnique({ where: { id } });
    if (!existing || existing.houseId !== user.houseId) {
      return NextResponse.json({ error: "Player not found or access denied" }, { status: 404 });
    }

    const updated = await db.player.update({
      where: { id },
      data: {
        name: name ? name.trim() : existing.name,
        position: position !== undefined ? position : existing.position,
        jerseyNumber: jerseyNumber !== undefined ? jerseyNumber : existing.jerseyNumber,
        dateOfBirth: dateOfBirth !== undefined ? dateOfBirth : existing.dateOfBirth,
      },
    });

    await logAuditAction({
      tournamentId: house.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "MASTER_PLAYER_EDITED",
      entity: "Player",
      entityId: id,
      details: `Captain ${user.name} edited master profile for ${updated.name} (${existing.playerId})`,
    });

    return NextResponse.json({ success: true, player: updated });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update player" }, { status: 500 });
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
        { error: "Team details editing is closed. Deadline has passed." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "Player ID required" }, { status: 400 });

    const existing = await db.player.findUnique({ where: { id } });
    if (!existing || existing.houseId !== user.houseId) {
      return NextResponse.json({ error: "Player not found or access denied" }, { status: 404 });
    }

    await db.player.delete({ where: { id } });

    await logAuditAction({
      tournamentId: house.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "MASTER_PLAYER_REMOVED",
      entity: "Player",
      entityId: id,
      details: `Captain ${user.name} removed master profile for ${existing.name} (${existing.playerId})`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete player" }, { status: 500 });
  }
}
