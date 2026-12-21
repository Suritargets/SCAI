import { A } from "@/lib/adminTheme";

const COLORS: Record<string, { bg: string; text: string }> = {
  pending: { bg: "#fef3c7", text: "#92400e" },
  confirmed: { bg: "#dcfce7", text: "#166534" },
  cancelled: { bg: "#fee2e2", text: "#991b1b" },
  completed: { bg: "#e0e7ff", text: "#3730a3" },
  draft: { bg: "#f1f5f9", text: "#475569" },
  published: { bg: "#dcfce7", text: "#166534" },
  unread: { bg: "#dbeafe", text: "#1e40af" },
  read: { bg: "#f1f5f9", text: "#64748b" },
};

export default function AdminBadge({ status, label }: { status: string; label?: string }) {
  const c = COLORS[status] ?? { bg: A.bgAlt, text: A.textMuted };
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 700,
        background: c.bg,
        color: c.text,
        textTransform: "capitalize",
      }}
    >
      {label ?? status}
    </span>
  );
}
