import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { realtimeServer } from "@/lib/realtime";
import { logAuditAction } from "@/lib/auditLogger";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !["UMPIRE", "ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { matchId, houseId, scoreType, value, comment, currentPeriod, extraData, actionType } = await req.json();

    if (!matchId) return NextResponse.json({ error: "Match ID required" }, { status: 400 });

    const match = await db.match.findUnique({ where: { id: matchId }, include: { houseA: true, houseB: true, event: { include: { sport: true } } } });
    if (!match) return NextResponse.json({ error: "Match not found" }, { status: 404 });

    let newScoreA = match.scoreA;
    let newScoreB = match.scoreB;

    if (actionType === "INCREMENT") {
      if (houseId === match.houseAId) newScoreA += value || 1;
      else if (houseId === match.houseBId) newScoreB += value || 1;
    } else if (actionType === "DECREMENT") {
      if (houseId === match.houseAId) newScoreA = Math.max(0, newScoreA - (value || 1));
      else if (houseId === match.houseBId) newScoreB = Math.max(0, newScoreB - (value || 1));
    } else if (actionType === "SET_EXACT") {
      if (houseId === match.houseAId) newScoreA = value;
      else if (houseId === match.houseBId) newScoreB = value;
    }

    const updatedMatch = await db.match.update({
      where: { id: matchId },
      data: {
        status: match.status === "SCHEDULED" ? "LIVE" : match.status,
        scoreA: newScoreA,
        scoreB: newScoreB,
        currentPeriod: currentPeriod !== undefined ? currentPeriod : match.currentPeriod,
        extraData: extraData !== undefined ? JSON.stringify(extraData) : match.extraData,
      },
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
      },
    });

    if (scoreType) {
      await db.matchScore.create({
        data: {
          matchId,
          houseId: houseId || match.houseAId,
          scoreType,
          value: value || 1,
          period: currentPeriod || match.currentPeriod,
          comment,
        },
      });

      await db.matchEvent.create({
        data: {
          matchId,
          type: "POINT",
          description: comment || `${scoreType} added (${value || 1} pts). Score: ${newScoreA} - ${newScoreB}`,
          houseId: houseId || null,
        },
      });
    }

    await logAuditAction({
      tournamentId: match.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "MATCH_SCORE_UPDATED",
      entity: "Match",
      entityId: matchId,
      details: `Umpire ${user.name} updated score for ${match.event.name}: ${match.houseA.name} (${newScoreA}) vs ${match.houseB.name} (${newScoreB})`,
    });

    realtimeServer.broadcast("MATCH_UPDATED", updatedMatch);

    return NextResponse.json({ success: true, match: updatedMatch });
  } catch (error) {
    console.error("Score update error:", error);
    return NextResponse.json({ error: "Failed to update score" }, { status: 500 });
  }
}
