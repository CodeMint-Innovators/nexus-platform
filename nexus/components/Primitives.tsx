"use client";
export default function Primitives() {
  const primitives = [
    {
      icon: "⚡",
      name: "REASON",
      tag: "Phase 1 — Live",
      tagColor: "#00ff88",
      desc: "Deploy AI reasoning as a callable primitive. Chain complex logic, multi-step analysis, and decision trees through a single API endpoint. Your entire company's intelligence layer.",
      features: ["Chain-of-thought reasoning", "Multi-model orchestration", "Structured JSON output", "Streaming responses"],
      code: `nx.reason({
  query: "analyze churn risk",
  context: userData,
  output: "structured"
})`
    },
    {
      icon: "🧠",
      name: "REMEMBER",
      tag: "Phase 1 — Live",
      tagColor: "#00ff88",
      desc: "Persistent, queryable AI memory across all your users and sessions. Vector storage, semantic search, and context injection — all managed for you. Your product gets smarter forever.",
      features: ["Persistent vector memory", "Semantic similarity search", "Cross-session context", "Automatic summarization"],
      code: `nx.remember({
  userId: "usr_123",
  store: interaction,
  retrieve: { top_k: 10 }
})`
    },
    {
      icon: "🎯",
      name: "ACT",
      tag: "Phase 2 — Beta",
      tagColor: "#febc2e",
      desc: "Give your AI the ability to take real-world actions. Connect to any API, trigger workflows, execute code, and control your entire software stack through intent.",
      features: ["Native tool calling", "Workflow automation", "API integration hub", "Human-in-the-loop"],
      code: `nx.act({
  intent: "send_invoice",
  params: { client, amount },
  confirm: false
})`
    },
  ];

  return (
    <section id="primitives" style={{ padding: "120px 40px", position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 80 }}>
        <span style={{
          display: "inline-block",
          background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.25)",
          borderRadius: 2, padding: "6px 16px",
          fontFamily: "'Space Mono', monospace", fontSize: 11,
          letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--accent)",
          marginBottom: 24
        }}>The Three Primitives</span>
        <h2 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
          Everything Your Company<br />Needs to Think
        </h2>
        <p style={{ color: "var(--muted)", fontSize: 18, marginTop: 20, maxWidth: 560, margin: "20px auto 0" }}>
          Three primitives. Infinite applications. One SDK that replaces your entire AI stack.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
        {primitives.map((p, i) => (
          <div key={i} style={{
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: 36, transition: "all 0.3s", cursor: "default",
            position: "relative", overflow: "hidden"
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = "rgba(0,212,255,0.3)";
            e.currentTarget.style.transform = "translateY(-6px)";
            e.currentTarget.style.boxShadow = "0 20px 60px rgba(0,0,0,0.4)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}>
            {/* Glow top */}
            <div style={{
              position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
              width: 200, height: 1,
              background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.5), transparent)"
            }} />

            <div style={{ fontSize: 36, marginBottom: 16 }}>{p.icon}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Space Mono', monospace", fontSize: 18, fontWeight: 700, letterSpacing: "0.1em" }}>{p.name}</h3>
              <span style={{
                fontSize: 10, padding: "3px 10px", borderRadius: 2,
                border: `1px solid ${p.tagColor}22`,
                background: `${p.tagColor}11`,
                color: p.tagColor, fontFamily: "'Space Mono', monospace",
                letterSpacing: "0.1em"
              }}>{p.tag}</span>
            </div>
            <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>{p.desc}</p>
            
            <ul style={{ listStyle: "none", marginBottom: 28 }}>
              {p.features.map((f, fi) => (
                <li key={fi} style={{
                  fontSize: 13, color: "var(--text)", padding: "4px 0",
                  display: "flex", alignItems: "center", gap: 8
                }}>
                  <span style={{ color: "var(--accent)", fontSize: 10 }}>◆</span>
                  {f}
                </li>
              ))}
            </ul>

            <div style={{
              background: "#030810", borderRadius: 6, padding: 16,
              fontFamily: "'Space Mono', monospace", fontSize: 12, lineHeight: 1.8,
              color: "var(--accent)", border: "1px solid var(--border)"
            }}>
              <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{p.code}</pre>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
