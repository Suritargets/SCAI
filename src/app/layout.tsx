import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SCAI — Suriname Chartered Accountants Institute",
  description: "SCAI is the authority in Suriname that protects the accountancy profession and improves its quality in accordance with international standards.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: "#f8fafd", color: "#111827", minHeight: "100vh" }}>
        {children}
      </body>
    </html>
  );
}
