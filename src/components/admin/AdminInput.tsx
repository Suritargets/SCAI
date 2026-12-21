import { A } from "@/lib/adminTheme";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label?: string };
type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string };
type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string };

const fieldStyle: React.CSSProperties = {
  width: "100%",
  padding: "9px 12px",
  borderRadius: A.radius,
  border: `1px solid ${A.border}`,
  fontSize: A.fontSize,
  fontFamily: "inherit",
  color: A.text,
  background: A.white,
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: A.textMuted,
  marginBottom: 6,
};

export function AdminInput({ label, style, ...rest }: InputProps) {
  return (
    <div>
      {label && <label style={labelStyle}>{label}</label>}
      <input className="admin-input" {...rest} style={{ ...fieldStyle, ...style }} />
    </div>
  );
}

export function AdminTextarea({ label, style, ...rest }: TextareaProps) {
  return (
    <div>
      {label && <label style={labelStyle}>{label}</label>}
      <textarea className="admin-input" {...rest} style={{ ...fieldStyle, resize: "vertical", ...style }} />
    </div>
  );
}

export function AdminSelect({ label, style, children, ...rest }: SelectProps) {
  return (
    <div>
      {label && <label style={labelStyle}>{label}</label>}
      <select className="admin-input" {...rest} style={{ ...fieldStyle, ...style }}>
        {children}
      </select>
    </div>
  );
}
