"use client";
import { useEffect, useState } from "react";
import { A } from "@/lib/adminTheme";
import AdminCard from "@/components/admin/AdminCard";
import AdminTable, { AdminColumn } from "@/components/admin/AdminTable";
import AdminBadge from "@/components/admin/AdminBadge";
import AdminButton from "@/components/admin/AdminButton";
import { AdminInput, AdminTextarea, AdminSelect } from "@/components/admin/AdminInput";

type Service = {
  id: number;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number | null;
  currency: string;
  isActive: boolean;
  sortOrder: number;
};

type Form = {
  name: string;
  description: string;
  durationMinutes: string;
  price: string;
  currency: string;
  isActive: boolean;
  sortOrder: string;
};

const emptyForm: Form = {
  name: "",
  description: "",
  durationMinutes: "30",
  price: "",
  currency: "SRD",
  isActive: true,
  sortOrder: "0",
};

function toForm(s: Service): Form {
  return {
    name: s.name,
    description: s.description ?? "",
    durationMinutes: String(s.durationMinutes),
    price: s.price == null ? "" : String(s.price),
    currency: s.currency,
    isActive: s.isActive,
    sortOrder: String(s.sortOrder),
  };
}

export default function AdminDienstenPage() {
  const [rows, setRows] = useState<Service[] | null>(null);
  const [editing, setEditing] = useState<Service | "new" | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/admin/services");
      if (!res.ok) throw new Error();
      setRows(await res.json());
    } catch {
      setError("Diensten laden is niet gelukt.");
      setRows([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function open(target: Service | "new") {
    setEditing(target);
    setForm(target === "new" ? emptyForm : toForm(target));
    setConfirmDelete(false);
    setError(null);
  }

  function close() {
    setEditing(null);
    setConfirmDelete(false);
    setError(null);
  }

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function save() {
    const duration = Number(form.durationMinutes);
    if (!form.name.trim()) return setError("Naam is verplicht.");
    if (!Number.isInteger(duration) || duration < 5) return setError("Duur moet minimaal 5 minuten zijn.");
    if (form.price !== "" && (!Number.isInteger(Number(form.price)) || Number(form.price) < 0)) {
      return setError("Prijs moet een heel getal zijn (of leeg).");
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      durationMinutes: duration,
      price: form.price === "" ? null : Number(form.price),
      currency: form.currency,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder) || 0,
    };

    setBusy(true);
    setError(null);
    try {
      const isNew = editing === "new";
      const res = await fetch(isNew ? "/api/admin/services" : `/api/admin/services/${(editing as Service).id}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Opslaan is niet gelukt.");
        return;
      }
      await load();
      close();
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(s: Service) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/services/${s.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Verwijderen is niet gelukt.");
        setConfirmDelete(false);
        return;
      }
      await load();
      close();
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setBusy(false);
    }
  }

  const columns: AdminColumn<Service>[] = [
    { header: "Volgorde", render: (r) => r.sortOrder },
    { header: "Naam", render: (r) => <strong>{r.name}</strong> },
    { header: "Duur", render: (r) => `${r.durationMinutes} min` },
    { header: "Prijs", render: (r) => (r.price == null ? "—" : `${r.currency} ${r.price}`) },
    {
      header: "Status",
      render: (r) => <AdminBadge status={r.isActive ? "published" : "draft"} label={r.isActive ? "Actief" : "Inactief"} />,
    },
    {
      header: "",
      render: (r) => (
        <AdminButton variant="secondary" onClick={() => open(r)}>
          Bewerken
        </AdminButton>
      ),
    },
  ];

  const isNew = editing === "new";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: A.darkBlue, margin: 0 }}>Diensten</h1>
        <AdminButton onClick={() => open("new")}>Nieuwe dienst</AdminButton>
      </div>

      <AdminCard>
        {rows === null ? (
          <p style={{ color: A.textMuted }}>Laden...</p>
        ) : (
          <>
            {error && !editing && <p style={{ color: A.danger, marginBottom: 12 }}>{error}</p>}
            <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} emptyMessage="Nog geen diensten. Voeg er een toe." />
          </>
        )}
      </AdminCard>
      <p style={{ fontSize: 13, color: A.textMuted, marginTop: 12 }}>
        Alleen actieve diensten zijn zichtbaar op de boekingspagina. Een dienst met afspraken kan niet worden verwijderd; zet
        hem dan op inactief.
      </p>

      {editing && (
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
            style={{ background: A.white, borderRadius: 12, padding: 28, width: 480, maxWidth: "90vw", maxHeight: "90vh", overflowY: "auto" }}
          >
            <h2 style={{ fontSize: 18, fontWeight: 700, color: A.darkBlue, marginBottom: 16 }}>
              {isNew ? "Nieuwe dienst" : "Dienst bewerken"}
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <AdminInput label="Naam" value={form.name} onChange={(e) => set("name", e.target.value)} />
              <AdminTextarea
                label="Omschrijving"
                rows={3}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <AdminInput
                  label="Duur (minuten)"
                  type="number"
                  min={5}
                  step={5}
                  value={form.durationMinutes}
                  onChange={(e) => set("durationMinutes", e.target.value)}
                />
                <AdminInput
                  label="Volgorde"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => set("sortOrder", e.target.value)}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <AdminInput
                  label="Prijs (leeg = geen prijs)"
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                />
                <AdminSelect label="Valuta" value={form.currency} onChange={(e) => set("currency", e.target.value)}>
                  <option value="SRD">SRD</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </AdminSelect>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} />
                Actief (zichtbaar op de boekingspagina)
              </label>
            </div>

            {error && <p style={{ color: A.danger, fontSize: 13, marginTop: 14 }}>{error}</p>}

            {confirmDelete && !isNew ? (
              <div style={{ marginTop: 20 }}>
                <p style={{ fontSize: 14, marginBottom: 12 }}>Weet u zeker dat u deze dienst definitief wilt verwijderen?</p>
                <div style={{ display: "flex", gap: 10 }}>
                  <AdminButton variant="danger" disabled={busy} onClick={() => remove(editing as Service)}>
                    {busy ? "Bezig..." : "Ja, verwijderen"}
                  </AdminButton>
                  <AdminButton variant="secondary" disabled={busy} onClick={() => setConfirmDelete(false)}>
                    Terug
                  </AdminButton>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
                <AdminButton disabled={busy} onClick={save}>
                  {busy ? "Bezig..." : "Opslaan"}
                </AdminButton>
                <AdminButton variant="secondary" disabled={busy} onClick={close}>
                  Annuleren
                </AdminButton>
                {!isNew && (
                  <AdminButton variant="danger" disabled={busy} style={{ marginLeft: "auto" }} onClick={() => setConfirmDelete(true)}>
                    Verwijderen
                  </AdminButton>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export const dynamic = "force-dynamic";
