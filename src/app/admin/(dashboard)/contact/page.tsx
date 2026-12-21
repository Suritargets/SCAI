"use client";
import { useEffect, useState } from "react";
import { A } from "@/lib/adminTheme";
import AdminCard from "@/components/admin/AdminCard";
import AdminTable, { AdminColumn } from "@/components/admin/AdminTable";
import AdminBadge from "@/components/admin/AdminBadge";
import AdminButton from "@/components/admin/AdminButton";

type Submission = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function AdminContactPage() {
  const [rows, setRows] = useState<Submission[] | null>(null);
  const [selected, setSelected] = useState<Submission | null>(null);

  async function load() {
    const res = await fetch("/api/admin/contact-submissions");
    setRows(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(row: Submission, isRead: boolean) {
    await fetch("/api/admin/contact-submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, isRead }),
    });
    load();
    setSelected((s) => (s && s.id === row.id ? { ...s, isRead } : s));
  }

  const columns: AdminColumn<Submission>[] = [
    { header: "Status", render: (r) => <AdminBadge status={r.isRead ? "read" : "unread"} /> },
    { header: "Naam", render: (r) => r.name },
    { header: "E-mail", render: (r) => r.email },
    { header: "Onderwerp", render: (r) => r.subject || "—" },
    { header: "Datum", render: (r) => new Date(r.createdAt).toLocaleString("nl-NL") },
    {
      header: "",
      render: (r) => (
        <AdminButton
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            setSelected(r);
            if (!r.isRead) markRead(r, true);
          }}
        >
          Bekijken
        </AdminButton>
      ),
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: A.darkBlue, marginBottom: 20 }}>Contact inzendingen</h1>
      <AdminCard>
        {rows === null ? (
          <p style={{ color: A.textMuted }}>Laden...</p>
        ) : (
          <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} emptyMessage="Nog geen berichten ontvangen." />
        )}
      </AdminCard>

      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: A.white, borderRadius: 12, padding: 28, width: 480, maxWidth: "90vw" }}
          >
            <h2 style={{ fontSize: 18, fontWeight: 700, color: A.darkBlue, marginBottom: 12 }}>{selected.subject || "Bericht"}</h2>
            <p style={{ fontSize: 13, color: A.textMuted, marginBottom: 4 }}>
              <strong>{selected.name}</strong> &middot; {selected.email}
              {selected.phone ? ` · ${selected.phone}` : ""}
            </p>
            <p style={{ fontSize: 13, color: A.textMuted, marginBottom: 16 }}>
              {new Date(selected.createdAt).toLocaleString("nl-NL")}
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{selected.message}</p>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <AdminButton variant="secondary" onClick={() => markRead(selected, !selected.isRead)}>
                {selected.isRead ? "Markeer als ongelezen" : "Markeer als gelezen"}
              </AdminButton>
              <AdminButton variant="secondary" onClick={() => setSelected(null)}>
                Sluiten
              </AdminButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export const dynamic = "force-dynamic";
