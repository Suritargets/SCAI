"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StepIndicator from "./StepIndicator";

type Service = {
  id: number;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number | null;
  currency: string;
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: 8,
  border: "1px solid #e2e8f0",
  fontSize: 14,
  fontFamily: "inherit",
};

export default function BookingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[] | null>(null);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [startTime, setStartTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then(setServices);
  }, []);

  useEffect(() => {
    if (!date || !serviceId) {
      setSlots(null);
      return;
    }
    setSlots(null);
    fetch(`/api/availability?date=${date}&serviceId=${serviceId}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots || []));
  }, [date, serviceId]);

  const selectedService = services?.find((s) => s.id === serviceId) || null;
  const today = new Date().toISOString().slice(0, 10);

  async function handleConfirm() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          date,
          startTime,
          customerName,
          customerEmail,
          customerPhone,
          notes,
          company,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Er ging iets mis bij het boeken");
        return;
      }
      router.push("/boeken/bevestigd");
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card" style={{ padding: 36, maxWidth: 640, margin: "0 auto" }}>
      <StepIndicator current={step} />

      {step === 0 && (
        <div>
          <h3 style={{ marginBottom: 18, color: "#2B3990" }}>Kies een dienst</h3>
          {!services ? (
            <p>Laden...</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setServiceId(s.id)}
                  style={{
                    textAlign: "left",
                    padding: 16,
                    borderRadius: 8,
                    border: serviceId === s.id ? "2px solid #0075BE" : "1px solid #e2e8f0",
                    background: serviceId === s.id ? "#EBF5FD" : "#fff",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontWeight: 700, color: "#111827" }}>{s.name}</div>
                  {s.description && <div style={{ fontSize: 13, color: "#4B5563", marginTop: 4 }}>{s.description}</div>}
                  <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 6 }}>
                    {s.durationMinutes} min{s.price != null ? ` · ${(s.price / 100).toFixed(2)} ${s.currency}` : ""}
                  </div>
                </button>
              ))}
            </div>
          )}
          <div style={{ marginTop: 24, textAlign: "right" }}>
            <button className="btn-primary" disabled={!serviceId} onClick={() => setStep(1)}>
              Volgende
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          <h3 style={{ marginBottom: 18, color: "#2B3990" }}>Kies datum & tijd</h3>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Datum</label>
          <input
            type="date"
            min={today}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setStartTime("");
            }}
            style={inputStyle}
          />

          {date && (
            <div style={{ marginTop: 20 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Beschikbare tijden</label>
              {slots === null ? (
                <p style={{ fontSize: 13, color: "#4B5563" }}>Laden...</p>
              ) : slots.length === 0 ? (
                <p style={{ fontSize: 13, color: "#4B5563" }}>Geen beschikbare tijden op deze dag.</p>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {slots.map((t) => (
                    <button
                      key={t}
                      onClick={() => setStartTime(t)}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 6,
                        border: startTime === t ? "2px solid #0075BE" : "1px solid #e2e8f0",
                        background: startTime === t ? "#EBF5FD" : "#fff",
                        cursor: "pointer",
                        fontSize: 13,
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
            <button onClick={() => setStep(0)} style={{ background: "none", border: "none", color: "#4B5563", cursor: "pointer" }}>
              Terug
            </button>
            <button className="btn-primary" disabled={!date || !startTime} onClick={() => setStep(2)}>
              Volgende
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3 style={{ marginBottom: 18, color: "#2B3990" }}>Uw gegevens</h3>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }}
            aria-hidden="true"
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Naam</label>
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>E-mail</label>
              <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Telefoon</label>
              <input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Notitie (optioneel)</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} style={{ ...inputStyle, resize: "vertical" }} />
            </div>
          </div>
          <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between" }}>
            <button onClick={() => setStep(1)} style={{ background: "none", border: "none", color: "#4B5563", cursor: "pointer" }}>
              Terug
            </button>
            <button className="btn-primary" disabled={!customerName || !customerEmail} onClick={() => setStep(3)}>
              Volgende
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 style={{ marginBottom: 18, color: "#2B3990" }}>Bevestig uw afspraak</h3>
          <table style={{ width: "100%", fontSize: 14, marginBottom: 20 }}>
            <tbody>
              <tr><td style={{ padding: "6px 0", color: "#4B5563" }}>Dienst</td><td style={{ fontWeight: 700 }}>{selectedService?.name}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#4B5563" }}>Datum</td><td style={{ fontWeight: 700 }}>{date}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#4B5563" }}>Tijd</td><td style={{ fontWeight: 700 }}>{startTime}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#4B5563" }}>Naam</td><td style={{ fontWeight: 700 }}>{customerName}</td></tr>
              <tr><td style={{ padding: "6px 0", color: "#4B5563" }}>E-mail</td><td style={{ fontWeight: 700 }}>{customerEmail}</td></tr>
            </tbody>
          </table>
          {error && <p style={{ color: "#dc2626", fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button onClick={() => setStep(2)} style={{ background: "none", border: "none", color: "#4B5563", cursor: "pointer" }}>
              Terug
            </button>
            <button className="btn-primary" disabled={submitting} onClick={handleConfirm}>
              {submitting ? "Bezig..." : "Bevestig afspraak"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
