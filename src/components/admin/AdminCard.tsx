import { A } from "@/lib/adminTheme";

export default function AdminCard({
  title,
  action,
  children,
  style,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: A.white,
        border: `1px solid ${A.border}`,
        borderRadius: A.radius + 4,
        padding: 20,
        ...style,
      }}
    >
      {(title || action) && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          {title && <h2 style={{ fontSize: 16, fontWeight: 700, color: A.darkBlue, margin: 0 }}>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
