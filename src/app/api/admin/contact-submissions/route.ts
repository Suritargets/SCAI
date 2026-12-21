import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contactSubmissions } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/requireAdmin";

export async function GET() {
  try {
    await requireAdmin();
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
  const rows = await db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt));
  return NextResponse.json(rows);
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
  } catch (e) {
    if (e instanceof UnauthorizedError) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    throw e;
  }
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!id) return NextResponse.json({ error: "id is verplicht" }, { status: 400 });

  await db
    .update(contactSubmissions)
    .set({ isRead: body?.isRead !== false })
    .where(eq(contactSubmissions.id, id));

  return NextResponse.json({ ok: true });
}

export const dynamic = "force-dynamic";
