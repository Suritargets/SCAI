"use client";
import ReactMarkdown from "react-markdown";
import { A } from "@/lib/adminTheme";
import { AdminTextarea } from "./AdminInput";

export default function MarkdownEditor({
  label,
  value,
  onChange,
  rows = 16,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <AdminTextarea
        label={label ? `${label} (Markdown)` : "Markdown"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        style={{ fontFamily: "monospace", fontSize: 13 }}
      />
      <div>
        <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: A.textMuted, marginBottom: 6 }}>
          Voorbeeld
        </label>
        <div
          style={{
            border: `1px solid ${A.border}`,
            borderRadius: A.radius,
            padding: 14,
            minHeight: rows * 20,
            background: A.bgAlt,
            fontSize: 14,
            lineHeight: 1.6,
            overflow: "auto",
          }}
        >
          <ReactMarkdown>{value || "*Nog geen inhoud...*"}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
