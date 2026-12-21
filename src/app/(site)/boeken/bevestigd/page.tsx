import Link from "next/link";
import { C } from "@/lib/constants";

export const metadata = {
  title: "Afspraak bevestigd — SCAI",
  robots: { index: false },
};

export default function BevestigdPage() {
  return (
    <section style={{ background: C.bg, padding: "150px 0 90px" }}>
      <div className="container">
        <div className="card" style={{ padding: 40, maxWidth: 560, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: "2.4rem", marginBottom: 12 }}>✓</div>
          <h1 style={{ fontSize: "1.6rem", color: "#2B3990", marginBottom: 12 }}>Uw afspraak is bevestigd</h1>
          <p style={{ color: "#4B5563", lineHeight: 1.7, marginBottom: 28 }}>
            Bedankt voor uw boeking. U ontvangt een bevestiging per e-mail, met een link om de afspraak te annuleren
            als u niet aanwezig kunt zijn.
          </p>
          <Link href="/" className="btn-primary" style={{ textDecoration: "none", display: "inline-block", padding: "12px 24px" }}>
            Terug naar home
          </Link>
        </div>
      </div>
    </section>
  );
}
