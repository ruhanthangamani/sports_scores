import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { tournamentId, title, content, isUrgent } = await req.json();

    if (!tournamentId || !title || !content) {
      return NextResponse.json({ error: "Tournament, title, and content are required" }, { status: 400 });
    }

    const news = await db.news.create({
      data: {
        tournamentId,
        title,
        content,
        authorName: user.name,
        isUrgent: !!isUrgent,
        published: true,
      },
    });

    await logAuditAction({
      tournamentId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "NEWS_PUBLISHED",
      entity: "News",
      entityId: news.id,
      details: `Admin ${user.name} published news/announcement: "${title}"`,
    });

    return NextResponse.json({ success: true, news });
  } catch (error) {
    return NextResponse.json({ error: "Failed to publish news" }, { status: 500 });
  }
}
