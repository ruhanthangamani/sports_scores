import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const players = await db.player.findMany({
      include: {
        house: true,
        registrations: {
          include: {
            event: {
              include: {
                sport: true,
              },
            },
          },
        },
      },
      orderBy: [{ house: { name: "asc" } }, { name: "asc" }],
    });

    return NextResponse.json({ players });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch public players list" }, { status: 500 });
  }
}
