"use client";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { A } from "@/lib/adminTheme";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/kalender", label: "Kalender", icon: "📅" },
  { href: "/admin/afspraken", label: "Afspraken", icon: "🗓️" },
  { href: "/admin/beschikbaarheid", label: "Beschikbaarheid", icon: "⏰" },
  { href: "/admin/diensten", label: "Diensten", icon: "🧾" },
  { href: "/admin/paginas", label: "Pagina's", icon: "📄" },
  { href: "/admin/blog", label: "Blog", icon: "📰" },
  { href: "/admin/media", label: "Media", icon: "🖼️" },
  { href: "/admin/contact", label: "Contact", icon: "✉️" },
  { href: "/admin/instellingen", label: "Instellingen", icon: "⚙️" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: A.bg }}>
      <aside
        style={{
          width: 230,
          flexShrink: 0,
          background: A.sidebarBg,
          color: A.sidebarText,
          display: "flex",
          flexDirection: "column",
          padding: "20px 0",
        }}
      >
        <div style={{ padding: "0 20px 20px", fontWeight: 800, fontSize: 18, color: A.white }}>
          SCAI <span style={{ color: A.lightBlue }}>Admin</span>
        </div>
        <nav style={{ flex: 1 }}>
          {NAV.map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 20px",
                  color: active ? A.white : A.sidebarText,
                  background: active ? A.sidebarActiveBg : "transparent",
                  textDecoration: "none",
                  fontSize: 14,
                  fontWeight: active ? 700 : 500,
                }}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={logout}
          style={{
            margin: "10px 20px 0",
            padding: "9px 12px",
            background: "transparent",
            border: `1px solid ${A.sidebarText}`,
            color: A.sidebarText,
            borderRadius: A.radius,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          Uitloggen
        </button>
      </aside>
      <main style={{ flex: 1, padding: 28, maxWidth: "100%", overflow: "auto" }}>{children}</main>
    </div>
  );
}
