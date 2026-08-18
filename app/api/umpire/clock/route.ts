import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { realtimeServer } from "@/lib/realtime";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !["UMPIRE", "ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { matchId, action, timerSeconds, currentPeriod, status } = await req.json();

    if (!matchId) return NextResponse.json({ error: "Match ID required" }, { status: 400 });

    const match = await db.match.findUnique({ where: { id: matchId } });
    if (!match) return NextResponse.json({ error: "Match not found" }, { status: 404 });

    let updateData: any = {};

    if (action === "START") {
      updateData = {
        status: "LIVE",
        timerRunning: true,
        timerLastStarted: new Date(),
        ...(timerSeconds !== undefined ? { timerSeconds } : {}),
        ...(currentPeriod ? { currentPeriod } : {}),
      };
    } else if (action === "PAUSE") {
      updateData = {
        status: "PAUSED",
        timerRunning: false,
        ...(timerSeconds !== undefined ? { timerSeconds } : {}),
      };
    } else if (action === "RESUME") {
      updateData = {
        status: "LIVE",
        timerRunning: true,
        timerLastStarted: new Date(),
      };
    } else if (action === "RESET") {
      updateData = {
        timerRunning: false,
        timerSeconds: 0,
      };
    } else if (action === "UPDATE_STATE") {
      updateData = {
        ...(timerSeconds !== undefined ? { timerSeconds } : {}),
        ...(currentPeriod ? { currentPeriod } : {}),
        ...(status ? { status } : {}),
      };
    }

    const updatedMatch = await db.match.update({
      where: { id: matchId },
      data: updateData,
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
      },
    });

    realtimeServer.broadcast("MATCH_UPDATED", updatedMatch);

    return NextResponse.json({ success: true, match: updatedMatch });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update clock" }, { status: 500 });
  }
}
