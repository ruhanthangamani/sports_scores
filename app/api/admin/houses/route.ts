import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

export async function GET() {
  try {
    const houses = await db.house.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ houses });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch houses" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { tournamentId, name, shortName, color } = await req.json();

    if (!name || !shortName) {
      return NextResponse.json({ error: "House Name and Short Name are required" }, { status: 400 });
    }

    const house = await db.house.create({
      data: {
        tournamentId,
        name,
        shortName,
        color: color || "#DC2626",
      },
    });

    await logAuditAction({
      tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "HOUSE_CREATED",
      entity: "House",
      entityId: house.id,
      details: `Admin ${user.name} added house "${house.name}" (${house.shortName})`,
    });

    return NextResponse.json({ success: true, house });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create house" }, { status: 500 });
  }
}
