import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuthStore } from "../stores/app";
import RegionPicker from "../components/RegionPicker";

interface Server { id: string; region: string; rtt?: number; }

export default function ServerSelect() {
  const [servers, setServers] = useState<Server[]>([]);
  const mode = useAuthStore((s) => s.vpn.mode);
  const setVpn = useAuthStore((s) => s.setVpn);
  const plan = useAuthStore((s) => s.user?.plan);

  useEffect(() => {
    api.servers.latency().then(setServers).catch(() => api.servers.list().then(setServers));
  }, []);

  async function handleConnect(serverId: string) {
    const res = await api.vpn.connect(serverId);
    const srv = servers.find((s) => s.id === serverId);
    setVpn({ connected: true, server: serverId, region: srv?.region || null });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <h1>Servers</h1>
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <span>Mode:</span>
        <button
          onClick={() => setVpn({ mode: "auto" })}
          style={{ background: mode === "auto" ? "#38bdf8" : "#334155", color: mode === "auto" ? "#0f172a" : "#e2e8f0" }}
        >
          Auto
        </button>
        <button
          onClick={() => setVpn({ mode: "manual" })}
          style={{ background: mode === "manual" ? "#38bdf8" : "#334155", color: mode === "manual" ? "#0f172a" : "#e2e8f0" }}
          disabled={plan === "free"}
        >
          Manual
        </button>
        {plan === "free" && <span style={{ color: "#94a3b8", fontSize: "0.75rem" }}>(Free plan: Auto only)</span>}
      </div>
      <RegionPicker servers={servers} selected={null} onSelect={handleConnect} />
    </div>
  );
}
