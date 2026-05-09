import { useState } from "react";
import { api } from "../services/api";
import { useAuthStore } from "../stores/app";

export default function Billing() {
  const plan = useAuthStore((s) => s.user?.plan);
  const [loading, setLoading] = useState(false);

  async function handleUpgrade(currency: "usd" | "rub") {
    setLoading(true);
    try {
      const res = await api.payments.createIntent("paid", currency);
      window.open(res.url, "_blank");
    } catch (err) {
      alert("Payment error: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <h1>Billing</h1>
      <div style={{ display: "flex", gap: "1rem" }}>
        <div style={{ background: "#1e293b", borderRadius: 12, padding: "1.5rem", flex: 1, border: plan === "free" ? "1px solid #38bdf8" : "1px solid transparent" }}>
          <h2>Free</h2>
          <div style={{ fontSize: "2rem", fontWeight: 700, margin: "1rem 0" }}>$0</div>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.5rem" }}>
            <li>✓ 1 Mbps max speed</li>
            <li>✓ Auto region only</li>
          </ul>
          {plan === "free" && <button disabled style={{ width: "100%", background: "#334155" }}>Current</button>}
        </div>
        <div style={{ background: "#1e293b", borderRadius: 12, padding: "1.5rem", flex: 1, border: plan === "paid" ? "1px solid #38bdf8" : "1px solid transparent" }}>
          <h2>Pro</h2>
          <div style={{ fontSize: "2rem", fontWeight: 700, margin: "1rem 0" }}>$9.99</div>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1.5rem" }}>
            <li>✓ 10 Mbps max speed</li>
            <li>✓ Auto + Manual region</li>
          </ul>
          {plan === "paid" ? (
            <button disabled style={{ width: "100%", background: "#334155" }}>Active</button>
          ) : (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button onClick={() => handleUpgrade("usd")} disabled={loading} style={{ flex: 1, background: "#38bdf8", color: "#0f172a", fontWeight: 600 }}>
                Pay USD
              </button>
              <button onClick={() => handleUpgrade("rub")} disabled={loading} style={{ flex: 1, background: "#38bdf8", color: "#0f172a", fontWeight: 600 }}>
                Pay RUB
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
