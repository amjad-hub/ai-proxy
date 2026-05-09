import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

const nav = [
  { to: "/", label: "Dashboard" },
  { to: "/servers", label: "Servers" },
  { to: "/billing", label: "Billing" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const loc = useLocation();
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <nav style={{ width: 220, background: "#1e293b", padding: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <h2 style={{ marginBottom: "1rem", color: "#38bdf8" }}>ProxyVPN</h2>
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            style={{
              padding: "0.5rem 0.75rem",
              borderRadius: 8,
              background: loc.pathname === n.to ? "#334155" : "transparent",
              color: loc.pathname === n.to ? "#38bdf8" : "#94a3b8",
            }}
          >
            {n.label}
          </Link>
        ))}
      </nav>
      <main style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>{children}</main>
    </div>
  );
}
