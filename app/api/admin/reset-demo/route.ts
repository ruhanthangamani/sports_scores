import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { exec } from "child_process";
import { promisify } from "util";

const execPromise = promisify(exec);

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized admin access" }, { status: 403 });
    }

    // Execute npx tsx prisma/seed.ts
    const { stdout, stderr } = await execPromise("npx tsx prisma/seed.ts");
    console.log("Reset demo data output:", stdout);

    return NextResponse.json({ success: true, message: "Demo data reset successfully!" });
  } catch (error: any) {
    console.error("Reset demo data error:", error);
    return NextResponse.json({ error: error?.message || "Failed to reset demo data" }, { status: 500 });
  }
}
