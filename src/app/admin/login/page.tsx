"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { A } from "@/lib/adminTheme";
import { AdminInput } from "@/components/admin/AdminInput";
import AdminButton from "@/components/admin/AdminButton";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Inloggen mislukt");
        return;
      }
      router.push(searchParams.get("next") || "/admin");
      router.refresh();
    } catch {
      setError("Er ging iets mis. Probeer opnieuw.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: A.bg,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: 360,
          background: A.white,
          border: `1px solid ${A.border}`,
          borderRadius: 12,
          padding: 32,
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 800, color: A.darkBlue, marginTop: 0, marginBottom: 24 }}>
          SCAI Admin
        </h1>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <AdminInput
            label="E-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <AdminInput
            label="Wachtwoord"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <div style={{ color: A.danger, fontSize: 13 }}>{error}</div>}
          <AdminButton type="submit" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? "Bezig..." : "Inloggen"}
          </AdminButton>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
