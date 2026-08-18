import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const tournament = await db.tournament.findFirst({
      where: { status: { in: ["LIVE", "UPCOMING", "COMPLETED"] } },
      orderBy: { createdAt: "desc" },
    });

    if (!tournament) return NextResponse.json({ news: [] });

    const news = await db.news.findMany({
      where: { tournamentId: tournament.id, published: true },
      orderBy: [{ isUrgent: "desc" }, { publishedAt: "desc" }],
    });

    return NextResponse.json({ news });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}
