import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blockedPeriods } from "@/db/schema";
import { asc } from "drizzle-orm";
import { requireAdminOrResponse } from "@/lib/auth/requireAdmin";

export async function GET() {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const rows = await db.select().from(blockedPeriods).orderBy(asc(blockedPeriods.startDate));
  return NextResponse.json(rows);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => null);
  const startDate = body?.startDate;
  const endDate = body?.endDate;
  if (!startDate || !endDate) {
    return NextResponse.json({ error: "startDate en endDate zijn verplicht" }, { status: 400 });
  }

  const [row] = await db
    .insert(blockedPeriods)
    .values({ startDate, endDate, reason: body?.reason || null })
    .returning();

  return NextResponse.json(row, { status: 201 });
}

export const dynamic = "force-dynamic";
