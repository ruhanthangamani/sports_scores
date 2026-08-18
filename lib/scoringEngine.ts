import { db } from "./db";
import { realtimeServer } from "./realtime";
import { logAuditAction } from "./auditLogger";

export interface HouseScoreStats {
  houseId: string;
  name: string;
  shortName: string;
  color: string;
  points: number;
  goldCount: number;
  silverCount: number;
  bronzeCount: number;
  totalWins: number;
  teamWins: number;
  individualWins: number;
  rank: number;
  isTied?: boolean;
}

export async function recalculateHouseLeaderboard(tournamentId: string): Promise<HouseScoreStats[]> {
  const houses = await db.house.findMany({
    where: { tournamentId },
  });

  const statsMap: Map<string, HouseScoreStats> = new Map();

  houses.forEach((h) => {
    statsMap.set(h.id, {
      houseId: h.id,
      name: h.name,
      shortName: h.shortName,
      color: h.color,
      points: 0,
      goldCount: 0,
      silverCount: 0,
      bronzeCount: 0,
      totalWins: 0,
      teamWins: 0,
      individualWins: 0,
      rank: 0,
      isTied: false,
    });
  });

  // 1. Process Match-Based Official Results
  const officialResults = await db.result.findMany({
    where: { tournamentId, isOfficial: true },
    include: { event: true },
  });

  for (const res of officialResults) {
    if (res.winnerHouseId && statsMap.has(res.winnerHouseId)) {
      const winner = statsMap.get(res.winnerHouseId)!;
      winner.points += res.winnerPoints || 10;
      winner.goldCount += 1;
      winner.totalWins += 1;
      if (res.event?.type === "TEAM") winner.teamWins += 1;
      else winner.individualWins += 1;
    }

    if (res.runnerUpHouseId && statsMap.has(res.runnerUpHouseId)) {
      const runner = statsMap.get(res.runnerUpHouseId)!;
      runner.points += res.runnerUpPoints || 5;
      runner.silverCount += 1;
    }

    if (res.thirdHouseId && statsMap.has(res.thirdHouseId)) {
      const third = statsMap.get(res.thirdHouseId)!;
      third.points += res.thirdPoints || 2;
      third.bronzeCount += 1;
    }
  }

  // 2. Process Direct-Result Official Performances (Athletics, Powerlifting, Weightlifting)
  const directResults = await db.directResult.findMany({
    where: { tournamentId, isOfficial: true },
    include: { event: true },
  });

  for (const dr of directResults) {
    if (dr.houseId && statsMap.has(dr.houseId)) {
      const h = statsMap.get(dr.houseId)!;
      h.points += dr.points || 0;

      if (dr.medal === "GOLD") {
        h.goldCount += 1;
        h.totalWins += 1;
        h.individualWins += 1;
      } else if (dr.medal === "SILVER") {
        h.silverCount += 1;
      } else if (dr.medal === "BRONZE") {
        h.bronzeCount += 1;
      }
    }
  }

  const houseStats = Array.from(statsMap.values());

  // 6-Tier Tie-Breaker Sorting
  houseStats.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goldCount !== a.goldCount) return b.goldCount - a.goldCount;
    if (b.silverCount !== a.silverCount) return b.silverCount - a.silverCount;
    if (b.bronzeCount !== a.bronzeCount) return b.bronzeCount - a.bronzeCount;
    if (b.totalWins !== a.totalWins) return b.totalWins - a.totalWins;
    return b.teamWins - a.teamWins;
  });

  // Assign ranks
  for (let i = 0; i < houseStats.length; i++) {
    if (i > 0) {
      const prev = houseStats[i - 1];
      const curr = houseStats[i];
      const isEqual =
        prev.points === curr.points &&
        prev.goldCount === curr.goldCount &&
        prev.silverCount === curr.silverCount &&
        prev.bronzeCount === curr.bronzeCount &&
        prev.totalWins === curr.totalWins &&
        prev.teamWins === curr.teamWins;

      if (isEqual) {
        curr.rank = prev.rank;
        curr.isTied = true;
        prev.isTied = true;
      } else {
        curr.rank = i + 1;
      }
    } else {
      houseStats[i].rank = 1;
    }

    await db.house.update({
      where: { id: houseStats[i].houseId },
      data: {
        points: houseStats[i].points,
        goldCount: houseStats[i].goldCount,
        silverCount: houseStats[i].silverCount,
        bronzeCount: houseStats[i].bronzeCount,
        rank: houseStats[i].rank,
      },
    });
  }

  realtimeServer.broadcast("leaderboard_update", houseStats);
  return houseStats;
}

export async function submitOfficialResult({ matchId, winnerHouseId, runnerUpHouseId, thirdHouseId, notes, userId, userName, userRole }: any) {
  const match = await db.match.findUnique({
    where: { id: matchId },
    include: { event: true },
  });

  if (!match) throw new Error("Match not found");

  const existingResult = await db.result.findFirst({
    where: { matchId },
  });

  let result;
  if (existingResult) {
    result = await db.result.update({
      where: { id: existingResult.id },
      data: {
        winnerHouseId,
        runnerUpHouseId: runnerUpHouseId || null,
        thirdHouseId: thirdHouseId || null,
        isOfficial: true,
        officialNotes: notes || "Submitted by Umpire",
      },
    });
  } else {
    result = await db.result.create({
      data: {
        tournamentId: match.tournamentId,
        eventId: match.eventId,
        matchId: match.id,
        winnerHouseId,
        runnerUpHouseId: runnerUpHouseId || null,
        thirdHouseId: thirdHouseId || null,
        winnerPoints: 10,
        runnerUpPoints: 5,
        thirdPoints: 0,
        isOfficial: true,
        officialNotes: notes || "Submitted by Umpire",
      },
    });
  }

  await db.match.update({
    where: { id: matchId },
    data: {
      status: "COMPLETED",
      winnerHouseId,
      runnerUpHouseId: runnerUpHouseId || null,
    },
  });

  await recalculateHouseLeaderboard(match.tournamentId);

  await logAuditAction({
    tournamentId: match.tournamentId,
    userId,
    userName,
    userRole,
    action: "OFFICIAL_RESULT_SUBMITTED",
    entity: "Match",
    entityId: match.id,
    details: `Official result submitted for match #${match.matchNumber || match.id} (${match.scoreA} - ${match.scoreB})`,
  });

  return result;
}

export async function correctOfficialResult({ resultId, newWinnerHouseId, newRunnerUpHouseId, reason, userId, userName, userRole }: any) {
  const result = await db.result.findUnique({
    where: { id: resultId },
  });

  if (!result) throw new Error("Result not found");

  const updated = await db.result.update({
    where: { id: resultId },
    data: {
      winnerHouseId: newWinnerHouseId,
      runnerUpHouseId: newRunnerUpHouseId || null,
      officialNotes: `Corrected: ${reason}`,
    },
  });

  await recalculateHouseLeaderboard(result.tournamentId);

  await logAuditAction({
    tournamentId: result.tournamentId,
    userId,
    userName,
    userRole,
    action: "RESULT_CORRECTED",
    entity: "Result",
    entityId: result.id,
    details: `Admin ${userName} corrected official result for result ID ${result.id}. Reason: ${reason}`,
  });

  return updated;
}
