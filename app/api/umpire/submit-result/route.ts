import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { submitOfficialResult } from "@/lib/scoringEngine";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !["UMPIRE", "ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { matchId, winnerHouseId, runnerUpHouseId, thirdHouseId, notes } = await req.json();

    if (!matchId || !winnerHouseId) {
      return NextResponse.json({ error: "Match ID and Winner House are required" }, { status: 400 });
    }

    const result = await submitOfficialResult({
      matchId,
      winnerHouseId,
      runnerUpHouseId,
      thirdHouseId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      notes,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error("Submit official result error:", error);
    return NextResponse.json({ error: error?.message || "Failed to submit official result" }, { status: 500 });
  }
}
