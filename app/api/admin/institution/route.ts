import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logAuditAction } from "@/lib/auditLogger";

export async function GET() {
  try {
    const institution = await db.institution.findFirst({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ institution });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch institution config" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized admin access" }, { status: 403 });
    }

    const { id, name, shortName, description, contactInfo, logoUrl } = await req.json();

    let updated;
    if (id) {
      updated = await db.institution.update({
        where: { id },
        data: { name, shortName, description, contactInfo, logoUrl },
      });
    } else {
      updated = await db.institution.create({
        data: {
          name: name || "Amrita Vishwa Vidyapeetham",
          shortName: shortName || "AMRITA",
          description,
          contactInfo,
          logoUrl,
        },
      });
    }

    // Update system setting cache
    await db.systemSetting.upsert({
      where: { key: "INSTITUTION_NAME" },
      update: { value: updated.name },
      create: { key: "INSTITUTION_NAME", value: updated.name },
    });

    await logAuditAction({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "INSTITUTION_CONFIG_UPDATED",
      entity: "Institution",
      entityId: updated.id,
      details: `Admin ${user.name} updated institution config to "${updated.name}" (${updated.shortName})`,
    });

    return NextResponse.json({ success: true, institution: updated });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update institution" }, { status: 500 });
  }
}
