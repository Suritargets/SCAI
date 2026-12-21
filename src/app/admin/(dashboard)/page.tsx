import { db } from "@/db";
import { bookings, contactSubmissions } from "@/db/schema";
import { and, eq, gte, count } from "drizzle-orm";
import AdminCard from "@/components/admin/AdminCard";
import { A } from "@/lib/adminTheme";

export default async function AdminDashboardPage() {
  const today = new Date().toISOString().slice(0, 10);

  const [[pendingCount], [unreadCount], [upcomingCount]] = await Promise.all([
    db.select({ value: count() }).from(bookings).where(eq(bookings.status, "pending")),
    db.select({ value: count() }).from(contactSubmissions).where(eq(contactSubmissions.isRead, false)),
    db
      .select({ value: count() })
      .from(bookings)
      .where(and(gte(bookings.date, today), eq(bookings.status, "confirmed"))),
  ]);

  const stats = [
    { label: "Openstaande afspraken", value: pendingCount.value },
    { label: "Ongelezen berichten", value: unreadCount.value },
    { label: "Bevestigde afspraken (komend)", value: upcomingCount.value },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: A.darkBlue, marginBottom: 20 }}>Dashboard</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {stats.map((s) => (
          <AdminCard key={s.label}>
            <div style={{ fontSize: 32, fontWeight: 800, color: A.midBlue }}>{s.value}</div>
            <div style={{ fontSize: 13, color: A.textMuted, marginTop: 4 }}>{s.label}</div>
          </AdminCard>
        ))}
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
