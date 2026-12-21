import { NextRequest, NextResponse } from "next/server";
import { txDb } from "@/db/txClient";
import { availability, blockedPeriods, bookings, services } from "@/db/schema";
import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { sendEmail } from "@/lib/email/sendEmail";
import { bookingConfirmationEmail, bookingAdminNotificationEmail } from "@/lib/email/templates";

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function minutesToTime(m: number): string {
  return `${Math.floor(m / 60).toString().padStart(2, "0")}:${(m % 60).toString().padStart(2, "0")}`;
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  // Honeypot
  if (body?.company) {
    return NextResponse.json({ ok: true });
  }

  const serviceId = Number(body?.serviceId);
  const date = typeof body?.date === "string" ? body.date : "";
  const startTime = typeof body?.startTime === "string" ? body.startTime : "";
  const customerName = typeof body?.customerName === "string" ? body.customerName.trim() : "";
  const customerEmail = typeof body?.customerEmail === "string" ? body.customerEmail.trim() : "";
  const customerPhone = typeof body?.customerPhone === "string" ? body.customerPhone.trim() : undefined;
  const notes = typeof body?.notes === "string" ? body.notes.trim() : undefined;

  if (!serviceId || !date || !startTime || !customerName || !customerEmail) {
    return NextResponse.json({ error: "Alle verplichte velden moeten ingevuld zijn" }, { status: 400 });
  }

  try {
    const result = await txDb.transaction(async (tx) => {
      const [service] = await tx.select().from(services).where(eq(services.id, serviceId)).limit(1);
      if (!service || !service.isActive) {
        throw new Error("SERVICE_NOT_FOUND");
      }

      const dayOfWeek = new Date(`${date}T00:00:00`).getUTCDay();
      const [dayAvailability] = await tx
        .select()
        .from(availability)
        .where(and(eq(availability.dayOfWeek, dayOfWeek), eq(availability.isOpen, true)))
        .limit(1);
      if (!dayAvailability) throw new Error("SLOT_UNAVAILABLE");

      const blocked = await tx
        .select()
        .from(blockedPeriods)
        .where(and(lte(blockedPeriods.startDate, date), gte(blockedPeriods.endDate, date)));
      if (blocked.length > 0) throw new Error("SLOT_UNAVAILABLE");

      const endTime = minutesToTime(timeToMinutes(startTime) + service.durationMinutes);

      // Lock overlapping rows for this date to serialize concurrent booking attempts.
      const overlapping = await tx.execute(sql`
        SELECT id, start_time, end_time FROM bookings
        WHERE date = ${date} AND status != 'cancelled'
        AND start_time < ${endTime} AND end_time > ${startTime}
        FOR UPDATE
      `);
      if (overlapping.rows.length >= dayAvailability.maxBookingsPerSlot) {
        throw new Error("SLOT_UNAVAILABLE");
      }

      const [booking] = await tx
        .insert(bookings)
        .values({
          serviceId,
          date,
          startTime,
          endTime,
          customerName,
          customerEmail,
          customerPhone,
          notes,
          status: "confirmed",
        })
        .returning();

      return { booking, service };
    });

    const details = {
      customerName: result.booking.customerName,
      serviceName: result.service.name,
      date: result.booking.date,
      startTime: result.booking.startTime,
      endTime: result.booking.endTime,
      cancelToken: result.booking.cancelToken,
    };

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
    await Promise.allSettled([
      sendEmail({
        to: result.booking.customerEmail,
        subject: "Uw afspraak is bevestigd — SCAI",
        html: bookingConfirmationEmail(details),
      }),
      adminEmail
        ? sendEmail({
            to: adminEmail,
            subject: "Nieuwe afspraak geboekt — SCAI",
            html: bookingAdminNotificationEmail({
              ...details,
              customerEmail: result.booking.customerEmail,
              customerPhone: result.booking.customerPhone ?? undefined,
              notes: result.booking.notes ?? undefined,
            }),
          })
        : Promise.resolve(),
    ]);

    return NextResponse.json({ ok: true, bookingId: result.booking.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message === "SLOT_UNAVAILABLE") {
      return NextResponse.json({ error: "Dit tijdslot is niet meer beschikbaar" }, { status: 409 });
    }
    if (message === "SERVICE_NOT_FOUND") {
      return NextResponse.json({ error: "Dienst niet gevonden" }, { status: 404 });
    }
    console.error(err);
    return NextResponse.json({ error: "Er ging iets mis bij het boeken" }, { status: 500 });
  }
}
