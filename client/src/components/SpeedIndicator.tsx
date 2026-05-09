interface Props { used: number; limit: number; }

export default function SpeedIndicator({ used, limit }: Props) {
  const pct = Math.min((used / limit) * 100, 100);
  return (
    <div style={{ background: "#1e293b", borderRadius: 12, padding: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
        <span>Bandwidth</span>
        <span>{used.toFixed(1)} / {limit} Mbps</span>
      </div>
      <div style={{ height: 8, background: "#334155", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: pct > 80 ? "#ef4444" : "#38bdf8", borderRadius: 4, transition: "width 0.3s" }} />
      </div>
    </div>
  );
}
