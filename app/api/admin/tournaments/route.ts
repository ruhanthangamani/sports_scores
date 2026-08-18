import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

export async function GET() {
  try {
    const tournaments = await db.tournament.findMany({
      include: {
        institution: true,
        houses: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ tournaments });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tournaments" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { name, academicYear, startDate, endDate, description } = await req.json();

    const institution = await db.institution.findFirst({ orderBy: { createdAt: "desc" } });
    if (!institution) return NextResponse.json({ error: "No active institution configured" }, { status: 400 });

    const tournament = await db.tournament.create({
      data: {
        institutionId: institution.id,
        name,
        academicYear: academicYear || "2026-2027",
        startDate: startDate || null,
        endDate: endDate || null,
        description: description || null,
        status: "REGISTRATION_OPEN",
        teamEditDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Default 14 days
      },
    });

    await logAuditAction({
      tournamentId: tournament.id,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "TOURNAMENT_CREATED",
      entity: "Tournament",
      entityId: tournament.id,
      details: `Admin ${user.name} created tournament "${tournament.name}" (${tournament.academicYear})`,
    });

    return NextResponse.json({ success: true, tournament });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create tournament" }, { status: 500 });
  }
}
