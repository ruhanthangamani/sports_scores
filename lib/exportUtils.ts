import * as XLSX from "xlsx";
import Papa from "papaparse";

export function generateCSVString(data: any[]): string {
  return Papa.unparse(data);
}

export function generateXLSXBuffer(sheetName: string, data: any[]): Uint8Array {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const buf = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return new Uint8Array(buf);
}

export function formatResultsForExport(results: any[]) {
  return results.map((res) => {
    const extraScore = res.match?.extraData ? JSON.parse(res.match.extraData) : {};
    return {
      "Result ID": res.id,
      "Institution": res.tournament?.institution?.name || "Amrita Vishwa Vidyapeetham",
      "Tournament": res.tournament?.name || "Inter-House Sports Championship 2026",
      "Date": res.match?.date || res.createdAt ? new Date(res.createdAt).toLocaleDateString() : "-",
      "Time": res.match?.time || "-",
      "Sport": res.event?.sport?.name || "-",
      "Event": res.event?.name || "-",
      "Gender": res.event?.gender || "-",
      "Match Stage": res.match?.stage || "FINAL",
      "Venue": res.match?.venue?.name || "Main Arena",
      "House / Team A": res.match?.houseA?.name || res.winnerHouse?.name || "-",
      "Score A": res.match ? res.match.scoreA : "-",
      "House / Team B": res.match?.houseB?.name || res.runnerUpHouse?.name || "-",
      "Score B": res.match ? res.match.scoreB : "-",
      "Winner": res.winnerHouse?.name || "-",
      "Runner-Up": res.runnerUpHouse?.name || "-",
      "Third Place": res.thirdHouse?.name || "-",
      "Result Status": res.isOfficial ? "OFFICIAL / VERIFIED" : "UNVERIFIED",
      "Umpire Name": res.match?.umpire?.name || "Chief Umpire John",
      "Umpire Email": res.match?.umpire?.email || "umpire.john@sports.edu",
      "Points Awarded Winner": res.winnerPoints || 10,
      "Points Awarded Runner-Up": res.runnerUpPoints || 5,
      "Official Notes": res.officialNotes || "Verified Result",
    };
  });
}

export function formatUmpireReportForExport(matches: any[]) {
  return matches.map((m) => ({
    "Match ID": m.id,
    "Umpire Name": m.umpire?.name || "Chief Umpire John",
    "Umpire Email": m.umpire?.email || "umpire.john@sports.edu",
    "Tournament": m.tournament?.name || "Inter-House Sports Championship 2026",
    "Sport": m.event?.sport?.name || "-",
    "Event": m.event?.name || "-",
    "Gender": m.event?.gender || "-",
    "Match Stage": m.stage || "-",
    "Date": m.date || "-",
    "Time": m.time || "-",
    "Venue": m.venue?.name || "-",
    "House A": m.houseA?.name || "-",
    "Score A": m.scoreA,
    "House B": m.houseB?.name || "-",
    "Score B": m.scoreB,
    "Winner": m.winnerHouse?.name || (m.status === "COMPLETED" ? "TIED / DRAW" : "-"),
    "Match Status": m.status,
  }));
}

export function formatPlayersForExport(players: any[]) {
  return players.map((p) => ({
    "Player ID": p.playerId,
    "Player Name": p.name,
    "Gender": p.gender,
    "House": p.house?.name || "-",
    "Position / Category": p.position || "—",
    "Jersey Number": p.jerseyNumber || "—",
    "Registration Status": p.registrationStatus || "APPROVED",
    "Registered Events Count": p.registrations?.length || 0,
    "Registered Events": p.registrations?.map((r: any) => `${r.event?.sport?.name} (${r.event?.name})`).join("; ") || "House Roster",
  }));
}

export function formatScheduleForExport(matches: any[]) {
  return matches.map((m) => ({
    "Match ID": m.id,
    "Match #": m.matchNumber || "-",
    "Date": m.date || "-",
    "Time": m.time || "-",
    "Sport": m.event?.sport?.name || "-",
    "Event": m.event?.name || "-",
    "Gender": m.event?.gender || "-",
    "Stage": m.stage || "-",
    "House A": m.houseA?.name || "-",
    "House B": m.houseB?.name || "-",
    "Venue": m.venue?.name || "-",
    "Umpire": m.umpire?.name || "Unassigned",
    "Status": m.status,
    "Score": `${m.scoreA} - ${m.scoreB}`,
  }));
}

export function formatLeaderboardForExport(leaderboard: any[]) {
  return leaderboard.map((l) => ({
    "Rank": l.rank,
    "House Name": l.name,
    "Gold Medals": l.goldCount,
    "Silver Medals": l.silverCount,
    "Bronze Medals": l.bronzeCount,
    "Total House Points": l.points,
  }));
}
