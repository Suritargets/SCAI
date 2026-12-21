import { C } from "@/lib/constants";
import BookingWizard from "@/components/booking/BookingWizard";

export const metadata = {
  title: "Boek een afspraak — SCAI",
  description: "Boek online een afspraak bij SCAI.",
};

export default function BoekenPage() {
  return (
    <>
      <section className="hero-gradient" style={{ paddingTop: 130, paddingBottom: 60 }}>
        <div className="container">
          <div className="fade-up" style={{ maxWidth: 600 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 28, height: 2, background: "#00AEEF" }} />
              <span style={{ color: "#00AEEF", fontSize: "0.72rem", letterSpacing: "0.18em", textTransform: "uppercase", fontWeight: 700 }}>
                Afspraak
              </span>
            </div>
            <h1 style={{ fontSize: "2.8rem", fontWeight: 700, color: "white", lineHeight: 1.15, letterSpacing: "-0.02em" }}>
              Boek een <span style={{ color: "#00AEEF" }}>afspraak</span>
            </h1>
          </div>
        </div>
      </section>

      <section style={{ background: C.bg, padding: "60px 0" }}>
        <div className="container">
          <BookingWizard />
        </div>
      </section>
    </>
  );
}

export const dynamic = "force-dynamic";
