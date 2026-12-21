"use client";
import { A } from "@/lib/adminTheme";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

export default function AdminButton({ variant = "primary", style, children, ...rest }: Props) {
  const base: React.CSSProperties = {
    padding: "9px 16px",
    borderRadius: A.radius,
    fontSize: A.fontSize,
    fontWeight: 600,
    cursor: rest.disabled ? "not-allowed" : "pointer",
    border: "1px solid transparent",
    opacity: rest.disabled ? 0.6 : 1,
    transition: "opacity 0.15s ease",
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: { background: A.midBlue, color: A.white },
    secondary: { background: A.white, color: A.text, border: `1px solid ${A.border}` },
    danger: { background: A.danger, color: A.white },
  };

  return (
    <button {...rest} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}
