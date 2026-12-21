import { emailWrapper } from "./layout";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://scai.sr";

type BookingDetails = {
  customerName: string;
  serviceName: string;
  date: string;
  startTime: string;
  endTime: string;
  cancelToken?: string;
};

function bookingDetailsTable(b: BookingDetails) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;">
    <tr><td style="padding:4px 0;color:#4B5563;">Dienst</td><td style="padding:4px 0;font-weight:bold;">${b.serviceName}</td></tr>
    <tr><td style="padding:4px 0;color:#4B5563;">Datum</td><td style="padding:4px 0;font-weight:bold;">${b.date}</td></tr>
    <tr><td style="padding:4px 0;color:#4B5563;">Tijd</td><td style="padding:4px 0;font-weight:bold;">${b.startTime} - ${b.endTime}</td></tr>
  </table>`;
}

export function bookingConfirmationEmail(b: BookingDetails) {
  const cancelLink = b.cancelToken ? `${SITE_URL}/boeken/annuleren?token=${b.cancelToken}` : undefined;
  return emailWrapper(
    "Uw afspraak is bevestigd",
    `<p>Beste ${b.customerName},</p>
     <p>Bedankt voor uw boeking. Hieronder vindt u de details van uw afspraak.</p>
     ${bookingDetailsTable(b)}
     ${cancelLink ? `<p style="margin-top:20px;">Kunt u niet aanwezig zijn? <a href="${cancelLink}" style="color:#0075BE;">Annuleer uw afspraak</a>.</p>` : ""}`
  );
}

export function bookingAdminNotificationEmail(b: BookingDetails & { customerEmail: string; customerPhone?: string; notes?: string }) {
  return emailWrapper(
    "Nieuwe afspraak geboekt",
    `<p>Er is een nieuwe afspraak geboekt.</p>
     ${bookingDetailsTable(b)}
     <p><strong>Klant:</strong> ${b.customerName} &middot; ${b.customerEmail}${b.customerPhone ? ` &middot; ${b.customerPhone}` : ""}</p>
     ${b.notes ? `<p><strong>Notitie:</strong> ${b.notes}</p>` : ""}`
  );
}

export function bookingCancelledEmail(b: BookingDetails, cancelledBy: "customer" | "admin") {
  return emailWrapper(
    "Afspraak geannuleerd",
    `<p>Beste ${b.customerName},</p>
     <p>De onderstaande afspraak is geannuleerd${cancelledBy === "admin" ? " door SCAI" : ""}.</p>
     ${bookingDetailsTable(b)}
     <p>Wilt u een nieuwe afspraak maken? Bezoek <a href="${SITE_URL}/boeken" style="color:#0075BE;">onze boekingspagina</a>.</p>`
  );
}

export function contactConfirmationEmail(name: string) {
  return emailWrapper(
    "We hebben uw bericht ontvangen",
    `<p>Beste ${name},</p>
     <p>Bedankt voor uw bericht. We nemen zo spoedig mogelijk contact met u op.</p>`
  );
}

export function contactAdminNotificationEmail(data: { name: string; email: string; phone?: string; subject?: string; message: string }) {
  return emailWrapper(
    "Nieuw contactformulier bericht",
    `<p><strong>Naam:</strong> ${data.name}</p>
     <p><strong>E-mail:</strong> ${data.email}</p>
     ${data.phone ? `<p><strong>Telefoon:</strong> ${data.phone}</p>` : ""}
     ${data.subject ? `<p><strong>Onderwerp:</strong> ${data.subject}</p>` : ""}
     <p><strong>Bericht:</strong></p>
     <p style="white-space:pre-wrap;">${data.message}</p>`
  );
}
