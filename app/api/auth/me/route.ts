import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null });
    }

    let house = null;
    if (user.houseId) {
      house = await db.house.findUnique({
        where: { id: user.houseId },
        select: { id: true, name: true, shortName: true, color: true },
      });
    }

    return NextResponse.json({
      user: {
        ...user,
        house,
      },
    });
  } catch (error) {
    return NextResponse.json({ user: null });
  }
}
