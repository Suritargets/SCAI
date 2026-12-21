import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, services } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { sendEmail } from "@/lib/email/sendEmail";
import { bookingCancelledEmail } from "@/lib/email/templates";

async function loadByToken(token: string) {
  const [row] = await db
    .select({ booking: bookings, service: services })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(and(eq(bookings.cancelToken, token), ne(bookings.status, "cancelled")))
    .limit(1);
  return row;
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.json({ error: "token is verplicht" }, { status: 400 });

  const row = await loadByToken(token);
  if (!row) return NextResponse.json({ error: "Boeking niet gevonden of al geannuleerd" }, { status: 404 });

  return NextResponse.json({
    customerName: row.booking.customerName,
    serviceName: row.service.name,
    date: row.booking.date,
    startTime: row.booking.startTime,
    endTime: row.booking.endTime,
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  if (!token) return NextResponse.json({ error: "token is verplicht" }, { status: 400 });

  const row = await loadByToken(token);
  if (!row) return NextResponse.json({ error: "Boeking niet gevonden of al geannuleerd" }, { status: 404 });

  await db
    .update(bookings)
    .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy: "customer" })
    .where(eq(bookings.id, row.booking.id));

  const details = {
    customerName: row.booking.customerName,
    serviceName: row.service.name,
    date: row.booking.date,
    startTime: row.booking.startTime,
    endTime: row.booking.endTime,
  };

  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  await Promise.allSettled([
    sendEmail({ to: row.booking.customerEmail, subject: "Afspraak geannuleerd — SCAI", html: bookingCancelledEmail(details, "customer") }),
    adminEmail
      ? sendEmail({ to: adminEmail, subject: "Afspraak geannuleerd door klant — SCAI", html: bookingCancelledEmail(details, "customer") })
      : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true });
}
