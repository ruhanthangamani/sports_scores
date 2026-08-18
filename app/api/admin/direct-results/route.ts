import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";
import { recalculateHouseLeaderboard } from "@/lib/scoringEngine";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get("eventId");

    if (!eventId) return NextResponse.json({ error: "Event ID is required" }, { status: 400 });

    const event = await db.event.findUnique({
      where: { id: eventId },
      include: {
        sport: true,
        registrations: {
          include: {
            player: true,
            house: true,
          },
        },
        directResults: {
          include: {
            player: true,
            house: true,
          },
          orderBy: { rank: "asc" },
        },
      },
    });

    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    return NextResponse.json({ event });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch direct results" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "UMPIRE")) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { eventId, entries, officialNotes } = await req.json();

    if (!eventId || !Array.isArray(entries) || entries.length === 0) {
      return NextResponse.json({ error: "Event ID and entries array are required" }, { status: 400 });
    }

    const event = await db.event.findUnique({
      where: { id: eventId },
      include: { sport: true },
    });

    if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

    const isLowerBetter = event.rankingDirection === "LOWER" || event.sport?.rankingDirection === "LOWER";
    const unit = event.resultType === "TIME" ? "sec" : event.resultType === "DISTANCE" ? "m" : "kg";

    // Process best result for each entry
    const processedEntries = entries.map((entry: any) => {
      const a1 = entry.attempt1 ? parseFloat(entry.attempt1) : null;
      const a2 = entry.attempt2 ? parseFloat(entry.attempt2) : null;
      const a3 = entry.attempt3 ? parseFloat(entry.attempt3) : null;

      let best: number | null = null;
      if (event.resultType === "TIME") {
        best = a1; // Primary track time
      } else {
        const valid = [a1, a2, a3].filter((v) => v !== null && !isNaN(v)) as number[];
        best = valid.length > 0 ? Math.max(...valid) : null;
      }

      return {
        playerId: entry.playerId,
        houseId: entry.houseId,
        lane: entry.lane ? parseInt(entry.lane) : null,
        attempt1: a1,
        attempt2: a2,
        attempt3: a3,
        bestResult: best,
      };
    });

    // Filter valid non-null performances for ranking
    const validEntries = processedEntries.filter((e) => e.bestResult !== null);

    // Sort according to rankingDirection
    validEntries.sort((a, b) => {
      if (isLowerBetter) {
        return a.bestResult! - b.bestResult!; // Track time: lower is better
      } else {
        return b.bestResult! - a.bestResult!; // Field distance / weight: higher is better
      }
    });

    // Delete existing direct results for this event before inserting updated ones
    await db.directResult.deleteMany({ where: { eventId } });

    const createdResults = [];
    const officialName = user.name || "Chief Umpire John";

    for (let i = 0; i < processedEntries.length; i++) {
      const item = processedEntries[i];
      const rankIndex = validEntries.findIndex((v) => v.playerId === item.playerId);
      const rank = rankIndex !== -1 ? rankIndex + 1 : null;

      let medal: string | null = null;
      let points = 0;

      if (rank === 1) {
        medal = "GOLD";
        points = 6;
      } else if (rank === 2) {
        medal = "SILVER";
        points = 4;
      } else if (rank === 3) {
        medal = "BRONZE";
        points = 2;
      }

      const dr = await db.directResult.create({
        data: {
          tournamentId: event.tournamentId,
          eventId: event.id,
          houseId: item.houseId,
          playerId: item.playerId,
          lane: item.lane,
          attempt1: item.attempt1,
          attempt2: item.attempt2,
          attempt3: item.attempt3,
          bestResult: item.bestResult,
          unit,
          rank,
          medal,
          points,
          officialName,
          isOfficial: true,
        },
      });
      createdResults.push(dr);
    }

    // Mark Event status as COMPLETED
    await db.event.update({
      where: { id: eventId },
      data: { status: "COMPLETED" },
    });

    // Calculate house points from direct results & update Leaderboard
    await recalculateHouseLeaderboard(event.tournamentId);

    await logAuditAction({
      tournamentId: event.tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "DIRECT_RESULT_SUBMITTED",
      entity: "Event",
      entityId: event.id,
      details: `${user.role} ${user.name} submitted official direct performance results for ${event.name} (${createdResults.length} athletes ranked)`,
    });

    return NextResponse.json({ success: true, results: createdResults });
  } catch (error: any) {
    console.error("Direct Result API error:", error);
    return NextResponse.json({ error: error?.message || "Failed to submit direct results" }, { status: 500 });
  }
}
