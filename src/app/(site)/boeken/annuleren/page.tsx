import { Suspense } from "react";
import { C } from "@/lib/constants";
import CancelBooking from "@/components/booking/CancelBooking";

export const metadata = {
  title: "Afspraak annuleren — SCAI",
  robots: { index: false },
};

export default function AnnulerenPage() {
  return (
    <section style={{ background: C.bg, padding: "150px 0 90px" }}>
      <div className="container">
        <Suspense fallback={<p style={{ textAlign: "center" }}>Laden...</p>}>
          <CancelBooking />
        </Suspense>
      </div>
    </section>
  );
}
