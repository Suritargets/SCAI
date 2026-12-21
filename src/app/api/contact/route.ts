import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contactSubmissions } from "@/db/schema";
import { sendEmail } from "@/lib/email/sendEmail";
import { contactConfirmationEmail, contactAdminNotificationEmail } from "@/lib/email/templates";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  // Honeypot: a hidden field real users never fill in.
  if (body?.company) {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : undefined;
  const subject = typeof body?.subject === "string" ? body.subject.trim() : undefined;
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Naam, e-mail en bericht zijn verplicht" }, { status: 400 });
  }

  await db.insert(contactSubmissions).values({ name, email, phone, subject, message });

  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  await Promise.allSettled([
    sendEmail({ to: email, subject: "We hebben uw bericht ontvangen — SCAI", html: contactConfirmationEmail(name) }),
    adminEmail
      ? sendEmail({
          to: adminEmail,
          subject: "Nieuw contactformulier bericht — SCAI",
          html: contactAdminNotificationEmail({ name, email, phone, subject, message }),
        })
      : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true });
}
