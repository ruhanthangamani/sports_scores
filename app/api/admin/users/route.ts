import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { logAuditAction } from "@/lib/auditLogger";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { name, email, password, role, houseId } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Name, Email, Password, and Role are required" }, { status: 400 });
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: `User with email ${email} already exists` }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        houseId: role === "CAPTAIN" ? houseId : null,
        status: "ACTIVE",
      },
    });

    await logAuditAction({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: `${role}_CREATED`,
      entity: "User",
      entityId: newUser.id,
      details: `Admin ${user.name} created ${role} account for ${newUser.name} (${newUser.email})`,
    });

    return NextResponse.json({ success: true, user: newUser });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create user account" }, { status: 500 });
  }
}
