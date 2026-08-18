import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sports = await db.sport.findMany({
      include: {
        events: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ sports });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch sports" }, { status: 500 });
  }
}
