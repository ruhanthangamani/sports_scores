import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const tournamentId = searchParams.get("tournamentId");

    const matches = await db.match.findMany({
      where: tournamentId ? { tournamentId, status: { in: ["SCHEDULED", "LIVE", "PAUSED"] } } : { status: { in: ["SCHEDULED", "LIVE", "PAUSED"] } },
      include: {
        event: { include: { sport: true } },
        houseA: true,
        houseB: true,
        venue: true,
        umpire: true,
      },
    });

    const conflicts: any[] = [];

    // Group matches by date and time
    const dateTimeMap: Map<string, any[]> = new Map();

    for (const m of matches) {
      if (!m.date || !m.time) continue;
      const key = `${m.date}_${m.time}`;
      if (!dateTimeMap.has(key)) dateTimeMap.set(key, []);
      dateTimeMap.get(key)!.push(m);
    }

    // Detect conflicts within same date & time slots
    dateTimeMap.forEach((slotMatches, slotKey) => {
      if (slotMatches.length < 2) return;

      const venueSeen = new Map();
      const umpireSeen = new Map();
      const houseSeen = new Map();

      for (const m of slotMatches) {
        // Venue Conflict
        if (m.venueId) {
          if (venueSeen.has(m.venueId)) {
            conflicts.push({
              type: "VENUE_OVERLAP",
              severity: "HIGH",
              title: `Venue Double-Booking: ${m.venue.name}`,
              description: `Venue "${m.venue.name}" is assigned to both Match #${venueSeen.get(m.venueId).matchNumber || m.id} and Match #${m.matchNumber || m.id} on ${m.date} at ${m.time}.`,
              matches: [venueSeen.get(m.venueId).id, m.id],
            });
          } else {
            venueSeen.set(m.venueId, m);
          }
        }

        // Umpire Conflict
        if (m.umpireId) {
          if (umpireSeen.has(m.umpireId)) {
            conflicts.push({
              type: "UMPIRE_OVERLAP",
              severity: "HIGH",
              title: `Umpire Overlap: ${m.umpire.name}`,
              description: `Umpire "${m.umpire.name}" is scheduled to officiate multiple matches simultaneously on ${m.date} at ${m.time}.`,
              matches: [umpireSeen.get(m.umpireId).id, m.id],
            });
          } else {
            umpireSeen.set(m.umpireId, m);
          }
        }

        // House Conflict
        for (const hId of [m.houseAId, m.houseBId]) {
          if (houseSeen.has(hId)) {
            const conflictingHouseName = hId === m.houseAId ? m.houseA.name : m.houseB.name;
            conflicts.push({
              type: "HOUSE_OVERLAP",
              severity: "MEDIUM",
              title: `House Overlap: ${conflictingHouseName}`,
              description: `"${conflictingHouseName}" is scheduled for overlapping matches on ${m.date} at ${m.time}.`,
              matches: [houseSeen.get(hId).id, m.id],
            });
          } else {
            houseSeen.set(hId, m);
          }
        }
      }
    });

    return NextResponse.json({ conflicts });
  } catch (error) {
    return NextResponse.json({ error: "Failed to run conflict detection" }, { status: 500 });
  }
}
