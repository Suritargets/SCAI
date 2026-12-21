import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, services } from "@/db/schema";
import { desc, eq, and } from "drizzle-orm";
import { requireAdminOrResponse } from "@/lib/auth/requireAdmin";

export async function GET(request: NextRequest) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const status = request.nextUrl.searchParams.get("status");
  const date = request.nextUrl.searchParams.get("date");

  const conditions = [];
  if (status) conditions.push(eq(bookings.status, status as "pending" | "confirmed" | "cancelled" | "completed"));
  if (date) conditions.push(eq(bookings.date, date));

  const rows = await db
    .select({ booking: bookings, serviceName: services.name })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(bookings.date), desc(bookings.startTime));

  return NextResponse.json(rows.map((r) => ({ ...r.booking, serviceName: r.serviceName })));
}

export const dynamic = "force-dynamic";
