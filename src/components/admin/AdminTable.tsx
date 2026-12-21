import { A } from "@/lib/adminTheme";

export type AdminColumn<T> = {
  header: string;
  render: (row: T) => React.ReactNode;
  width?: string;
};

export default function AdminTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = "Geen resultaten.",
}: {
  columns: AdminColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  emptyMessage?: string;
}) {
  if (rows.length === 0) {
    return (
      <div style={{ padding: 32, textAlign: "center", color: A.textMuted, fontSize: 14 }}>{emptyMessage}</div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: A.fontSize }}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.header}
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  borderBottom: `2px solid ${A.border}`,
                  color: A.textMuted,
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                  width: col.width,
                  whiteSpace: "nowrap",
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} style={{ borderBottom: `1px solid ${A.border}` }}>
              {columns.map((col) => (
                <td key={col.header} style={{ padding: "10px 12px", verticalAlign: "middle" }}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
