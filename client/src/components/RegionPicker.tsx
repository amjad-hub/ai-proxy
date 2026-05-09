interface Server { id: string; region: string; rtt?: number; }
interface Props { servers: Server[]; selected: string | null; onSelect: (id: string) => void; }

export default function RegionPicker({ servers, selected, onSelect }: Props) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.75rem" }}>
      {servers.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s.id)}
          style={{
            padding: "1rem",
            borderRadius: 12,
            background: selected === s.id ? "#334155" : "#1e293b",
            border: selected === s.id ? "1px solid #38bdf8" : "1px solid #334155",
            textAlign: "left",
          }}
        >
          <div style={{ fontWeight: 600 }}>{s.region}</div>
          {s.rtt !== undefined && <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{s.rtt}ms</div>}
        </button>
      ))}
    </div>
  );
}
