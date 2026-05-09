import { useAuthStore } from "../stores/app";
import SpeedIndicator from "../components/SpeedIndicator";

export default function Dashboard() {
  const { vpn, user } = useAuthStore();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <h1>Dashboard</h1>
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <div style={{ background: "#1e293b", borderRadius: 12, padding: "1.5rem", flex: 1, minWidth: 200 }}>
          <div style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Plan</div>
          <div style={{ fontSize: "1.5rem", fontWeight: 700, textTransform: "capitalize" }}>{user?.plan || "free"}</div>
        </div>
        <div style={{ background: "#1e293b", borderRadius: 12, padding: "1.5rem", flex: 1, minWidth: 200 }}>
          <div style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Status</div>
          <div style={{ fontSize: "1.5rem", fontWeight: 700, color: vpn.connected ? "#22c55e" : "#ef4444" }}>
            {vpn.connected ? "Connected" : "Disconnected"}
          </div>
        </div>
        <div style={{ background: "#1e293b", borderRadius: 12, padding: "1.5rem", flex: 1, minWidth: 200 }}>
          <div style={{ color: "#94a3b8", fontSize: "0.875rem" }}>Region</div>
          <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{vpn.region || "—"}</div>
        </div>
      </div>
      <SpeedIndicator used={vpn.bandwidth.used} limit={vpn.bandwidth.limit} />
    </div>
  );
}
