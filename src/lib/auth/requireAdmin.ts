import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
  }
}

/**
 * Defense-in-depth check used inside admin API routes in addition to
 * middleware.ts, which already gates /api/admin/*.
 */
export async function requireAdmin() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) throw new UnauthorizedError();

  const payload = await verifySessionToken(token);
  if (!payload) throw new UnauthorizedError();

  const [user] = await db.select().from(users).where(eq(users.id, Number(payload.sub))).limit(1);
  if (!user || user.sessionVersion !== payload.sv) throw new UnauthorizedError();

  return user;
}

/**
 * Convenience wrapper for admin API routes: returns the admin user, or an
 * already-built 401 NextResponse to return early. Usage:
 *   const auth = await requireAdminOrResponse();
 *   if (auth instanceof NextResponse) return auth;
 */
export async function requireAdminOrResponse() {
  try {
    return await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
