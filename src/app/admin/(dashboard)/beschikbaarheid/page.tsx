"use client";
import { useEffect, useState } from "react";
import { A } from "@/lib/adminTheme";
import AdminCard from "@/components/admin/AdminCard";
import AdminTable, { AdminColumn } from "@/components/admin/AdminTable";
import AdminButton from "@/components/admin/AdminButton";
import { AdminInput } from "@/components/admin/AdminInput";

type Day = {
  dayOfWeek: number; // 0 = zondag
  isOpen: boolean;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  maxBookingsPerSlot: number;
};

type Blocked = { id: number; startDate: string; endDate: string; reason: string | null };

// Maandag t/m zondag
const WEEK = [
  { dayOfWeek: 1, label: "Maandag" },
  { dayOfWeek: 2, label: "Dinsdag" },
  { dayOfWeek: 3, label: "Woensdag" },
  { dayOfWeek: 4, label: "Donderdag" },
  { dayOfWeek: 5, label: "Vrijdag" },
  { dayOfWeek: 6, label: "Zaterdag" },
  { dayOfWeek: 0, label: "Zondag" },
];

const hhmm = (t: string) => t.slice(0, 5);

function defaultDay(dayOfWeek: number): Day {
  return { dayOfWeek, isOpen: false, startTime: "09:00", endTime: "17:00", slotDurationMinutes: 30, maxBookingsPerSlot: 1 };
}

function formatDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminBeschikbaarheidPage() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [blocked, setBlocked] = useState<Blocked[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [blockForm, setBlockForm] = useState({ startDate: "", endDate: "", reason: "" });
  const [blockError, setBlockError] = useState<string | null>(null);
  const [blockBusy, setBlockBusy] = useState(false);

  async function loadDays() {
    try {
      const res = await fetch("/api/admin/availability");
      if (!res.ok) throw new Error();
      const data: Day[] = await res.json();
      setDays(
        WEEK.map(({ dayOfWeek }) => {
          const row = data.find((d) => d.dayOfWeek === dayOfWeek);
          return row
            ? { ...row, startTime: hhmm(row.startTime), endTime: hhmm(row.endTime) }
            : defaultDay(dayOfWeek);
        })
      );
    } catch {
      setError("Beschikbaarheid laden is niet gelukt.");
      setDays(WEEK.map(({ dayOfWeek }) => defaultDay(dayOfWeek)));
    }
  }

  async function loadBlocked() {
    try {
      const res = await fetch("/api/admin/blocked-periods");
      if (!res.ok) throw new Error();
      setBlocked(await res.json());
    } catch {
      setBlockError("Geblokkeerde periodes laden is niet gelukt.");
      setBlocked([]);
    }
  }

  useEffect(() => {
    loadDays();
    loadBlocked();
  }, []);

  function update(dayOfWeek: number, patch: Partial<Day>) {
    setSaved(false);
    setDays((ds) => (ds ? ds.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, ...patch } : d)) : ds));
  }

  async function save() {
    if (!days) return;
    for (const d of days) {
      if (!d.isOpen) continue;
      const label = WEEK.find((w) => w.dayOfWeek === d.dayOfWeek)!.label;
      if (!d.startTime || !d.endTime || d.endTime <= d.startTime) {
        return setError(`${label}: de eindtijd moet na de starttijd liggen.`);
      }
      if (d.slotDurationMinutes < 5) return setError(`${label}: het interval moet minimaal 5 minuten zijn.`);
      if (d.maxBookingsPerSlot < 1) return setError(`${label}: minimaal 1 afspraak per tijdslot.`);
    }

    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Opslaan is niet gelukt.");
        return;
      }
      setSaved(true);
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setSaving(false);
    }
  }

  async function addBlocked() {
    if (!blockForm.startDate || !blockForm.endDate) return setBlockError("Vul een begin- en einddatum in.");
    if (blockForm.endDate < blockForm.startDate) return setBlockError("De einddatum mag niet voor de begindatum liggen.");
    setBlockBusy(true);
    setBlockError(null);
    try {
      const res = await fetch("/api/admin/blocked-periods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate: blockForm.startDate,
          endDate: blockForm.endDate,
          reason: blockForm.reason.trim() || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setBlockError(data.error || "Toevoegen is niet gelukt.");
        return;
      }
      setBlockForm({ startDate: "", endDate: "", reason: "" });
      await loadBlocked();
    } catch {
      setBlockError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setBlockBusy(false);
    }
  }

  async function removeBlocked(b: Blocked) {
    setBlockError(null);
    const res = await fetch(`/api/admin/blocked-periods/${b.id}`, { method: "DELETE" });
    if (!res.ok) return setBlockError("Verwijderen is niet gelukt.");
    loadBlocked();
  }

  const blockedColumns: AdminColumn<Blocked>[] = [
    { header: "Van", render: (r) => formatDate(r.startDate) },
    { header: "Tot en met", render: (r) => formatDate(r.endDate) },
    { header: "Reden", render: (r) => r.reason || "—" },
    {
      header: "",
      render: (r) => (
        <AdminButton variant="secondary" onClick={() => removeBlocked(r)}>
          Verwijderen
        </AdminButton>
      ),
    },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: A.darkBlue, marginBottom: 20 }}>Beschikbaarheid</h1>

      <AdminCard title="Openingstijden per weekdag">
        {days === null ? (
          <p style={{ color: A.textMuted }}>Laden...</p>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: A.fontSize }}>
                <thead>
                  <tr>
                    {["Dag", "Open", "Van", "Tot", "Interval (min)", "Max. per tijdslot"].map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          padding: "8px 10px",
                          borderBottom: `2px solid ${A.border}`,
                          color: A.textMuted,
                          fontSize: 12,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: 0.4,
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {WEEK.map(({ dayOfWeek, label }) => {
                    const d = days.find((x) => x.dayOfWeek === dayOfWeek)!;
                    return (
                      <tr key={dayOfWeek} style={{ borderBottom: `1px solid ${A.border}`, opacity: d.isOpen ? 1 : 0.6 }}>
                        <td style={{ padding: "8px 10px", fontWeight: 600 }}>{label}</td>
                        <td style={{ padding: "8px 10px" }}>
                          <input
                            type="checkbox"
                            aria-label={`${label} open`}
                            checked={d.isOpen}
                            onChange={(e) => update(dayOfWeek, { isOpen: e.target.checked })}
                          />
                        </td>
                        <td style={{ padding: "8px 10px", width: 130 }}>
                          <AdminInput
                            type="time"
                            aria-label={`${label} van`}
                            value={d.startTime}
                            disabled={!d.isOpen}
                            onChange={(e) => update(dayOfWeek, { startTime: e.target.value })}
                          />
                        </td>
                        <td style={{ padding: "8px 10px", width: 130 }}>
                          <AdminInput
                            type="time"
                            aria-label={`${label} tot`}
                            value={d.endTime}
                            disabled={!d.isOpen}
                            onChange={(e) => update(dayOfWeek, { endTime: e.target.value })}
                          />
                        </td>
                        <td style={{ padding: "8px 10px", width: 130 }}>
                          <AdminInput
                            type="number"
                            min={5}
                            step={5}
                            aria-label={`${label} interval`}
                            value={d.slotDurationMinutes}
                            disabled={!d.isOpen}
                            onChange={(e) => update(dayOfWeek, { slotDurationMinutes: Number(e.target.value) })}
                          />
                        </td>
                        <td style={{ padding: "8px 10px", width: 130 }}>
                          <AdminInput
                            type="number"
                            min={1}
                            aria-label={`${label} max per tijdslot`}
                            value={d.maxBookingsPerSlot}
                            disabled={!d.isOpen}
                            onChange={(e) => update(dayOfWeek, { maxBookingsPerSlot: Number(e.target.value) })}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {error && <p style={{ color: A.danger, fontSize: 13, marginTop: 14 }}>{error}</p>}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16 }}>
              <AdminButton disabled={saving} onClick={save}>
                {saving ? "Bezig..." : "Opslaan"}
              </AdminButton>
              {saved && <span style={{ color: A.success, fontSize: 13, fontWeight: 600 }}>Opgeslagen</span>}
            </div>
          </>
        )}
      </AdminCard>

      <AdminCard title="Geblokkeerde periodes (vakantie, feestdagen)" style={{ marginTop: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <AdminInput
            label="Van"
            type="date"
            value={blockForm.startDate}
            onChange={(e) => setBlockForm((f) => ({ ...f, startDate: e.target.value }))}
          />
          <AdminInput
            label="Tot en met"
            type="date"
            value={blockForm.endDate}
            onChange={(e) => setBlockForm((f) => ({ ...f, endDate: e.target.value }))}
          />
          <AdminInput
            label="Reden (optioneel)"
            value={blockForm.reason}
            onChange={(e) => setBlockForm((f) => ({ ...f, reason: e.target.value }))}
          />
          <AdminButton disabled={blockBusy} onClick={addBlocked}>
            {blockBusy ? "Bezig..." : "Toevoegen"}
          </AdminButton>
        </div>
        {blockError && <p style={{ color: A.danger, fontSize: 13, marginBottom: 12 }}>{blockError}</p>}
        {blocked === null ? (
          <p style={{ color: A.textMuted }}>Laden...</p>
        ) : (
          <AdminTable columns={blockedColumns} rows={blocked} rowKey={(r) => r.id} emptyMessage="Geen geblokkeerde periodes." />
        )}
      </AdminCard>
    </div>
  );
}

export const dynamic = "force-dynamic";
