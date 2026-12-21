import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blockedPeriods } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdminOrResponse } from "@/lib/auth/requireAdmin";

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  await db.delete(blockedPeriods).where(eq(blockedPeriods.id, Number(params.id)));
  return NextResponse.json({ ok: true });
}
