import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { db } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "sports-scores-secret-key-pantone-7426c-ruhan";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "CAPTAIN" | "UMPIRE" | "PUBLIC";
  houseId?: string | null;
}

export function signToken(user: SessionUser): string {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      houseId: user.houseId,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("sports_session")?.value;
  if (!token) return null;
  
  const payload = verifyToken(token);
  if (!payload) return null;

  const dbUser = await db.user.findUnique({
    where: { id: payload.id },
    select: { id: true, name: true, email: true, role: true, houseId: true, status: true },
  });

  if (!dbUser || dbUser.status !== "ACTIVE") return null;

  return {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role as any,
    houseId: dbUser.houseId,
  };
}

export async function requireRole(allowedRoles: Array<"ADMIN" | "CAPTAIN" | "UMPIRE" | "PUBLIC">): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user || !allowedRoles.includes(user.role)) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
