"use client";
export default function Stats() {
  const stats = [
    { value: "10M+", label: "API Calls / Day", sub: "and growing" },
    { value: "4,200+", label: "Companies Building", sub: "on NEXUS" },
    { value: "0.8ms", label: "P99 Latency", sub: "inference response" },
    { value: "$0", label: "To Get Started", sub: "forever free tier" },
  ];
  return (
    <section style={{ position: "relative", zIndex: 1, borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", maxWidth: 1100, margin: "0 auto" }}>
        {stats.map((s, i) => (
          <div key={i} style={{
            padding: "48px 40px", textAlign: "center",
            borderRight: i < 3 ? "1px solid var(--border)" : "none"
          }}>
            <div style={{
              fontSize: 48, fontWeight: 800, lineHeight: 1,
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
              marginBottom: 8
            }}>{s.value}</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--muted)" }}>{s.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
