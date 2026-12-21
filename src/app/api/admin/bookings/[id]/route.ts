import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, services } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdminOrResponse } from "@/lib/auth/requireAdmin";
import { sendEmail } from "@/lib/email/sendEmail";
import { bookingCancelledEmail } from "@/lib/email/templates";

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const [row] = await db
    .select({ booking: bookings, serviceName: services.name })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(eq(bookings.id, Number(params.id)))
    .limit(1);

  if (!row) return NextResponse.json({ error: "Afspraak niet gevonden" }, { status: 404 });
  return NextResponse.json({ ...row.booking, serviceName: row.serviceName });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (!["pending", "confirmed", "cancelled", "completed"].includes(status)) {
    return NextResponse.json({ error: "Ongeldige status" }, { status: 400 });
  }

  const [row] = await db
    .update(bookings)
    .set({
      status,
      ...(status === "cancelled" ? { cancelledAt: new Date(), cancelledBy: "admin" } : {}),
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, Number(params.id)))
    .returning();

  if (!row) return NextResponse.json({ error: "Afspraak niet gevonden" }, { status: 404 });

  if (status === "cancelled") {
    const [service] = await db.select().from(services).where(eq(services.id, row.serviceId)).limit(1);
    if (service) {
      await sendEmail({
        to: row.customerEmail,
        subject: "Afspraak geannuleerd — SCAI",
        html: bookingCancelledEmail(
          { customerName: row.customerName, serviceName: service.name, date: row.date, startTime: row.startTime, endTime: row.endTime },
          "admin"
        ),
      }).catch(() => {});
    }
  }

  return NextResponse.json(row);
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const [row] = await db
    .update(bookings)
    .set({ status: "cancelled", cancelledAt: new Date(), cancelledBy: "admin", updatedAt: new Date() })
    .where(eq(bookings.id, Number(params.id)))
    .returning();

  if (!row) return NextResponse.json({ error: "Afspraak niet gevonden" }, { status: 404 });

  const [service] = await db.select().from(services).where(eq(services.id, row.serviceId)).limit(1);
  if (service) {
    await sendEmail({
      to: row.customerEmail,
      subject: "Afspraak geannuleerd — SCAI",
      html: bookingCancelledEmail(
        { customerName: row.customerName, serviceName: service.name, date: row.date, startTime: row.startTime, endTime: row.endTime },
        "admin"
      ),
    }).catch(() => {});
  }

  return NextResponse.json({ ok: true });
}
