"use client";
import { useState } from "react";

export default function ContactForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${firstName} ${lastName}`.trim(),
          email,
          subject,
          message,
          company,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setFirstName("");
      setLastName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div style={{ padding: "20px 0", textAlign: "center" }}>
        <p style={{ fontSize: "1rem", color: "#2B3990", fontWeight: 600 }}>Bedankt voor uw bericht!</p>
        <p style={{ fontSize: "0.9rem", color: "#4B5563", marginTop: 8 }}>
          We hebben uw bericht ontvangen en nemen zo spoedig mogelijk contact met u op.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <input
        type="text"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }}
        aria-hidden="true"
      />
      <div className="grid-2" style={{ gap: 14 }}>
        <div>
          <label>First Name</label>
          <input type="text" placeholder="John" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </div>
        <div>
          <label>Last Name</label>
          <input type="text" placeholder="Doe" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>
      </div>
      <div>
        <label>Email Address</label>
        <input type="email" placeholder="john@company.sr" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <label>Subject</label>
        <input type="text" placeholder="Membership information" value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <div>
        <label>Message</label>
        <textarea
          rows={4}
          placeholder="Your message..."
          style={{ resize: "vertical" }}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </div>
      {status === "error" && (
        <p style={{ color: "#dc2626", fontSize: "0.85rem" }}>Er ging iets mis. Probeer het opnieuw.</p>
      )}
      <button className="btn-primary" style={{ padding: "14px" }} disabled={status === "sending"}>
        {status === "sending" ? "Versturen..." : "Send Message"}
      </button>
    </form>
  );
}
