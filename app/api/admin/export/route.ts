import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  generateCSVString,
  generateXLSXBuffer,
  formatPlayersForExport,
  formatScheduleForExport,
  formatResultsForExport,
  formatLeaderboardForExport,
  formatUmpireReportForExport,
} from "@/lib/exportUtils";
import { recalculateHouseLeaderboard } from "@/lib/scoringEngine";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "CAPTAIN")) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "players"; // "players" | "schedule" | "results" | "leaderboard" | "umpire-report"
    const format = searchParams.get("format") || "csv"; // "csv" | "xlsx"
    const houseId = searchParams.get("houseId");

    // Fetch active tournament
    const activeTournament = await db.tournament.findFirst({
      where: { status: { in: ["LIVE", "REGISTRATION_OPEN", "COMPLETED"] } },
      orderBy: { createdAt: "desc" },
    });

    const tournamentId = activeTournament?.id;
    let exportData: any[] = [];
    let filename = `${type}_export`;

    if (type === "players") {
      const whereClause: any = {};
      if (tournamentId) whereClause.tournamentId = tournamentId;
      if (houseId) whereClause.houseId = houseId;

      const players = await db.player.findMany({
        where: whereClause,
        include: {
          house: true,
          registrations: { include: { event: { include: { sport: true } } } },
        },
        orderBy: [{ house: { name: "asc" } }, { name: "asc" }],
      });
      exportData = formatPlayersForExport(players);
      filename = `House_Roster_Export_${new Date().toISOString().split("T")[0]}`;
    } else if (type === "schedule") {
      const matches = await db.match.findMany({
        where: tournamentId ? { tournamentId } : {},
        include: {
          event: { include: { sport: true } },
          houseA: true,
          houseB: true,
          venue: true,
          umpire: true,
        },
        orderBy: [{ date: "asc" }, { time: "asc" }],
      });
      exportData = formatScheduleForExport(matches);
      filename = `Match_Schedule_${new Date().toISOString().split("T")[0]}`;
    } else if (type === "results") {
      const results = await db.result.findMany({
        where: tournamentId ? { tournamentId, isOfficial: true } : { isOfficial: true },
        include: {
          tournament: { include: { institution: true } },
          event: { include: { sport: true } },
          winnerHouse: true,
          runnerUpHouse: true,
          thirdHouse: true,
          match: { include: { houseA: true, houseB: true, venue: true, umpire: true } },
        },
        orderBy: { updatedAt: "desc" },
      });
      exportData = formatResultsForExport(results);
      filename = `Match_Results_Official_${new Date().toISOString().split("T")[0]}`;
    } else if (type === "umpire-report") {
      const matches = await db.match.findMany({
        where: tournamentId ? { tournamentId } : {},
        include: {
          tournament: true,
          event: { include: { sport: true } },
          houseA: true,
          houseB: true,
          venue: true,
          umpire: true,
          winnerHouse: true,
        },
        orderBy: [{ date: "asc" }, { time: "asc" }],
      });
      exportData = formatUmpireReportForExport(matches);
      filename = `Umpire_Officiating_Report_${new Date().toISOString().split("T")[0]}`;
    } else if (type === "leaderboard") {
      const leaderboard = tournamentId ? await recalculateHouseLeaderboard(tournamentId) : [];
      exportData = formatLeaderboardForExport(leaderboard);
      filename = `House_Standings_Leaderboard_${new Date().toISOString().split("T")[0]}`;
    }

    if (format === "xlsx") {
      const buffer = generateXLSXBuffer(type.toUpperCase(), exportData);
      return new NextResponse(buffer as any, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="${filename}.xlsx"`,
        },
      });
    } else {
      const csv = generateCSVString(exportData);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}.csv"`,
        },
      });
    }
  } catch (error) {
    console.error("Export API Error:", error);
    return NextResponse.json({ error: "Failed to generate export file" }, { status: 500 });
  }
}
