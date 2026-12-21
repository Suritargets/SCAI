"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Details = { customerName: string; serviceName: string; date: string; startTime: string; endTime: string };

export default function CancelBooking() {
  const token = useSearchParams().get("token");
  const [details, setDetails] = useState<Details | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound" | "done">("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setState("notfound");
      return;
    }
    fetch(`/api/bookings/cancel?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        if (!res.ok) return setState("notfound");
        setDetails(await res.json());
        setState("ready");
      })
      .catch(() => setState("notfound"));
  }, [token]);

  async function cancel() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Annuleren is niet gelukt");
        return;
      }
      setState("done");
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ padding: 36, maxWidth: 560, margin: "0 auto" }}>
      <h1 style={{ fontSize: "1.5rem", color: "#2B3990", marginBottom: 16 }}>Afspraak annuleren</h1>
      {state === "loading" && <p>Laden...</p>}
      {state === "notfound" && <p>Deze afspraak is niet gevonden of is al geannuleerd.</p>}
      {state === "done" && <p>Uw afspraak is geannuleerd. U ontvangt hiervan een bevestiging per e-mail.</p>}
      {state === "ready" && details && (
        <>
          <p style={{ marginBottom: 6 }}><strong>{details.serviceName}</strong></p>
          <p style={{ color: "#4B5563", marginBottom: 24 }}>
            {details.date} om {details.startTime} – {details.endTime}
          </p>
          {error && <p style={{ color: "#B91C1C", marginBottom: 12 }}>{error}</p>}
          <button className="btn-primary" onClick={cancel} disabled={busy}>
            {busy ? "Bezig..." : "Afspraak annuleren"}
          </button>
        </>
      )}
    </div>
  );
}
