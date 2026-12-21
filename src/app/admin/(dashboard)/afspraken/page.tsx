"use client";
import { useEffect, useState } from "react";
import { A } from "@/lib/adminTheme";
import AdminCard from "@/components/admin/AdminCard";
import AdminTable, { AdminColumn } from "@/components/admin/AdminTable";
import AdminBadge from "@/components/admin/AdminBadge";
import AdminButton from "@/components/admin/AdminButton";

type Status = "pending" | "confirmed" | "cancelled" | "completed";

type Booking = {
  id: number;
  serviceName: string;
  date: string;
  startTime: string;
  endTime: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  notes: string | null;
  status: Status;
  cancelledAt: string | null;
  cancelledBy: string | null;
  createdAt: string;
};

const STATUS_LABEL: Record<Status, string> = {
  pending: "Openstaand",
  confirmed: "Bevestigd",
  cancelled: "Geannuleerd",
  completed: "Afgerond",
};

const FILTERS: { value: "" | Status; label: string }[] = [
  { value: "", label: "Alle" },
  { value: "pending", label: STATUS_LABEL.pending },
  { value: "confirmed", label: STATUS_LABEL.confirmed },
  { value: "completed", label: STATUS_LABEL.completed },
  { value: "cancelled", label: STATUS_LABEL.cancelled },
];

const hhmm = (t: string) => t.slice(0, 5);

function formatDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("nl-NL", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminAfsprakenPage() {
  const [rows, setRows] = useState<Booking[] | null>(null);
  const [filter, setFilter] = useState<"" | Status>("");
  const [selected, setSelected] = useState<Booking | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/admin/bookings");
      if (!res.ok) throw new Error();
      setRows(await res.json());
    } catch {
      setError("Afspraken laden is niet gelukt.");
      setRows([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function close() {
    setSelected(null);
    setConfirmCancel(false);
    setError(null);
  }

  async function setStatus(row: Booking, status: Status) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/bookings/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Bijwerken is niet gelukt.");
        return;
      }
      setConfirmCancel(false);
      await load();
      setSelected((s) => (s && s.id === row.id ? { ...s, status } : s));
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setBusy(false);
    }
  }

  const visible = (rows ?? []).filter((r) => !filter || r.status === filter);

  const columns: AdminColumn<Booking>[] = [
    { header: "Datum", render: (r) => formatDate(r.date) },
    { header: "Tijd", render: (r) => `${hhmm(r.startTime)} – ${hhmm(r.endTime)}` },
    { header: "Klant", render: (r) => r.customerName },
    { header: "Dienst", render: (r) => r.serviceName },
    { header: "Status", render: (r) => <AdminBadge status={r.status} label={STATUS_LABEL[r.status]} /> },
    {
      header: "",
      render: (r) => (
        <AdminButton variant="secondary" onClick={() => setSelected(r)}>
          Bekijken
        </AdminButton>
      ),
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: A.darkBlue, marginBottom: 20 }}>Afspraken</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {FILTERS.map((f) => (
          <AdminButton
            key={f.value}
            variant={filter === f.value ? "primary" : "secondary"}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </AdminButton>
        ))}
      </div>

      <AdminCard>
        {rows === null ? (
          <p style={{ color: A.textMuted }}>Laden...</p>
        ) : (
          <>
            {error && !selected && <p style={{ color: A.danger, marginBottom: 12 }}>{error}</p>}
            <AdminTable columns={columns} rows={visible} rowKey={(r) => r.id} emptyMessage="Geen afspraken gevonden." />
          </>
        )}
      </AdminCard>

      {selected && (
        <div
          onClick={close}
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: A.darkBlue, margin: 0 }}>{selected.serviceName}</h2>
              <AdminBadge status={selected.status} label={STATUS_LABEL[selected.status]} />
            </div>

            <p style={{ fontSize: 14, marginBottom: 4 }}>
              <strong>{formatDate(selected.date)}</strong> &middot; {hhmm(selected.startTime)} – {hhmm(selected.endTime)}
            </p>
            <p style={{ fontSize: 14, marginBottom: 2 }}>
              {selected.customerName} &middot;{" "}
              <a href={`mailto:${selected.customerEmail}`} style={{ color: A.midBlue }}>
                {selected.customerEmail}
              </a>
            </p>
            {selected.customerPhone && <p style={{ fontSize: 14, marginBottom: 2 }}>{selected.customerPhone}</p>}
            {selected.notes && (
              <p style={{ fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap", marginTop: 12 }}>{selected.notes}</p>
            )}
            <p style={{ fontSize: 12, color: A.textMuted, marginTop: 12 }}>
              Geboekt op {new Date(selected.createdAt).toLocaleString("nl-NL")}
              {selected.cancelledAt
                ? ` · Geannuleerd op ${new Date(selected.cancelledAt).toLocaleString("nl-NL")}${
                    selected.cancelledBy === "customer" ? " door klant" : selected.cancelledBy === "admin" ? " door SCAI" : ""
                  }`
                : ""}
            </p>

            {error && <p style={{ color: A.danger, fontSize: 13, marginTop: 12 }}>{error}</p>}

            {confirmCancel ? (
              <div style={{ marginTop: 20 }}>
                <p style={{ fontSize: 14, marginBottom: 12 }}>
                  Weet u zeker dat u deze afspraak wilt annuleren? De klant ontvangt hiervan een e-mail.
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <AdminButton variant="danger" disabled={busy} onClick={() => setStatus(selected, "cancelled")}>
                    {busy ? "Bezig..." : "Ja, annuleren"}
                  </AdminButton>
                  <AdminButton variant="secondary" disabled={busy} onClick={() => setConfirmCancel(false)}>
                    Terug
                  </AdminButton>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
                {selected.status === "pending" && (
                  <AdminButton disabled={busy} onClick={() => setStatus(selected, "confirmed")}>
                    Bevestigen
                  </AdminButton>
                )}
                {selected.status === "confirmed" && (
                  <AdminButton disabled={busy} onClick={() => setStatus(selected, "completed")}>
                    Afronden
                  </AdminButton>
                )}
                {(selected.status === "pending" || selected.status === "confirmed") && (
                  <AdminButton variant="danger" disabled={busy} onClick={() => setConfirmCancel(true)}>
                    Annuleren
                  </AdminButton>
                )}
                <AdminButton variant="secondary" onClick={close}>
                  Sluiten
                </AdminButton>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export const dynamic = "force-dynamic";
