"use client";
export default function Roadmap() {
  const items = [
    { q: "Q1 2025", title: "NEXUS Memory v1", desc: "Persistent vector memory. The hook is set.", done: true },
    { q: "Q2 2025", title: "NEXUS Reason v1", desc: "Multi-model reasoning API. All intelligence through one endpoint.", done: true },
    { q: "Q3 2025", title: "NEXUS Act (Beta)", desc: "Agent actions + tool calling. Your AI does real things.", done: true },
    { q: "Q4 2025", title: "Developer SDK 2.0", desc: "10,000 company target. Make the standard.", done: false, active: true },
    { q: "Q1 2026", title: "NEXUS Marketplace", desc: "Third-party ecosystem. Others build, NEXUS taxes.", done: false },
    { q: "Q2 2026", title: "NEXUS Silicon (Preview)", desc: "Custom AI inference chips. Own the compute.", done: false },
    { q: "Q3 2026", title: "NEXUS Vertical Apps", desc: "Apps built on NEXUS, owned by NEXUS.", done: false },
    { q: "2027+", title: "NEXUS Protocol Standard", desc: "Write the rules. Become the TCP/IP of AI.", done: false },
  ];

  return (
    <section style={{ padding: "120px 40px", position: "relative", zIndex: 1, background: "rgba(8,15,26,0.5)" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 80 }}>
          <span style={{
            display: "inline-block",
            background: "rgba(123,47,255,0.08)", border: "1px solid rgba(123,47,255,0.25)",
            borderRadius: 2, padding: "6px 16px",
            fontFamily: "'Space Mono', monospace", fontSize: 11,
            letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--accent2)",
            marginBottom: 24
          }}>Roadmap</span>
          <h2 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            The Path to<br />
            <span style={{
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
            }}>$10 Trillion</span>
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {items.map((item, i) => (
            <div key={i} style={{
              background: "var(--surface)",
              border: `1px solid ${item.active ? "var(--accent)" : item.done ? "rgba(0,255,136,0.2)" : "var(--border)"}`,
              borderRadius: 8, padding: 24,
              opacity: item.done || item.active ? 1 : 0.6
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <span style={{
                  fontFamily: "'Space Mono', monospace", fontSize: 11,
                  color: item.active ? "var(--accent)" : item.done ? "#00ff88" : "var(--muted)",
                  letterSpacing: "0.1em"
                }}>{item.q}</span>
                <span style={{
                  fontSize: 10, padding: "2px 8px", borderRadius: 2,
                  fontFamily: "'Space Mono', monospace",
                  background: item.done ? "rgba(0,255,136,0.1)" : item.active ? "rgba(0,212,255,0.1)" : "rgba(255,255,255,0.03)",
                  color: item.done ? "#00ff88" : item.active ? "var(--accent)" : "var(--muted)",
                  border: `1px solid ${item.done ? "rgba(0,255,136,0.2)" : item.active ? "rgba(0,212,255,0.2)" : "rgba(255,255,255,0.05)"}`
                }}>{item.done ? "SHIPPED" : item.active ? "IN PROGRESS" : "PLANNED"}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{item.title}</div>
              <div style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.5 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
