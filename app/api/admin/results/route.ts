import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { correctOfficialResult } from "@/lib/scoringEngine";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized admin action" }, { status: 403 });
    }

    const { resultId, newWinnerHouseId, newRunnerUpHouseId, newThirdHouseId, reason } = await req.json();

    if (!resultId || !newWinnerHouseId || !reason) {
      return NextResponse.json({ error: "Result ID, New Winner House, and Reason are required" }, { status: 400 });
    }

    const result = await correctOfficialResult({
      resultId,
      newWinnerHouseId,
      newRunnerUpHouseId,
      newThirdHouseId,
      reason,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error("Correction API error:", error);
    return NextResponse.json({ error: error?.message || "Failed to correct result" }, { status: 500 });
  }
}
