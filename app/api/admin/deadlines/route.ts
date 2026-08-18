import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { tournamentId, deadline, action } = await req.json();

    if (!tournamentId) return NextResponse.json({ error: "Tournament ID required" }, { status: 400 });

    let newDeadline: Date | null = null;
    let details = "";

    if (action === "SET" || action === "EXTEND") {
      if (!deadline) return NextResponse.json({ error: "Deadline date required" }, { status: 400 });
      newDeadline = new Date(deadline);
      details = `Admin ${user.name} set/extended team edit deadline to ${newDeadline.toISOString()}`;
    } else if (action === "LOCK_NOW") {
      newDeadline = new Date(Date.now() - 1000); // Past timestamp
      details = `Admin ${user.name} immediately locked captain editing.`;
    } else if (action === "REOPEN") {
      newDeadline = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days in future
      details = `Admin ${user.name} reopened team editing for 7 days.`;
    }

    const updated = await db.tournament.update({
      where: { id: tournamentId },
      data: { teamEditDeadline: newDeadline },
    });

    await logAuditAction({
      tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "DEADLINE_OVERRIDDEN",
      entity: "Tournament",
      entityId: tournamentId,
      details,
    });

    return NextResponse.json({ success: true, tournament: updated });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update deadline" }, { status: 500 });
  }
}
