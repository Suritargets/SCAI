const STEPS = ["Dienst", "Datum & tijd", "Gegevens", "Bevestiging"];

export default function StepIndicator({ current }: { current: number }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 32 }}>
      {STEPS.map((label, i) => (
        <div key={label} style={{ flex: 1, textAlign: "center" }}>
          <div
            style={{
              height: 4,
              borderRadius: 2,
              background: i <= current ? "#0075BE" : "#e2e8f0",
              marginBottom: 8,
            }}
          />
          <span style={{ fontSize: 12, color: i <= current ? "#2B3990" : "#9CA3AF", fontWeight: i === current ? 700 : 500 }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
