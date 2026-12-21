import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { availability } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { requireAdminOrResponse } from "@/lib/auth/requireAdmin";

export async function GET() {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const rows = await db.select().from(availability).orderBy(asc(availability.dayOfWeek));
  return NextResponse.json(rows);
}

// Bulk upsert: body = { days: [{ dayOfWeek, startTime, endTime, isOpen, slotDurationMinutes, maxBookingsPerSlot }] }
export async function PUT(request: NextRequest) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => null);
  const days = Array.isArray(body?.days) ? body.days : [];

  for (const day of days) {
    const dayOfWeek = Number(day.dayOfWeek);
    const [existing] = await db.select().from(availability).where(eq(availability.dayOfWeek, dayOfWeek)).limit(1);
    const values = {
      dayOfWeek,
      startTime: day.startTime,
      endTime: day.endTime,
      isOpen: !!day.isOpen,
      slotDurationMinutes: Number(day.slotDurationMinutes) || 30,
      maxBookingsPerSlot: Number(day.maxBookingsPerSlot) || 1,
    };
    if (existing) {
      await db.update(availability).set(values).where(eq(availability.id, existing.id));
    } else {
      await db.insert(availability).values(values);
    }
  }

  return NextResponse.json({ ok: true });
}

export const dynamic = "force-dynamic";
