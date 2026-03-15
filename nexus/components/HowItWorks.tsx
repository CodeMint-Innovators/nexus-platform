"use client";
export default function HowItWorks() {
  const phases = [
    {
      num: "01",
      phase: "Phase 1",
      title: "Own the Memory Layer",
      status: "LIVE",
      statusColor: "#00ff88",
      desc: "Every company that stores their user data, context, and intelligence in NEXUS becomes permanently dependent. Migrating memory is rebuilding your product from scratch.",
      metric: "4,200 companies locked in"
    },
    {
      num: "02",
      phase: "Phase 2",
      title: "Become the Developer Standard",
      status: "IN PROGRESS",
      statusColor: "#febc2e",
      desc: "10,000+ companies building on the NEXUS SDK. When every developer's muscle memory is NEXUS APIs, switching costs are existential. We write the standard, others follow.",
      metric: "Target: 10K companies by Q4"
    },
    {
      num: "03",
      phase: "Phase 3",
      title: "Tax the Ecosystem",
      status: "ROADMAP",
      statusColor: "var(--muted)",
      desc: "Every inference call, every memory query, every agent action = revenue. Not per seat — per transaction. The more AI proliferates, the more NEXUS earns. Infinite upside.",
      metric: "~$0.001 per call × 10B calls/day"
    },
    {
      num: "04",
      phase: "Phase 4",
      title: "Vertical Integration",
      status: "ROADMAP",
      statusColor: "var(--muted)",
      desc: "Own compute (NEXUS Silicon). Own applications (NEXUS Apps). Build up and down the stack until competitors can't reach our layer. AWS did it. We do it for AI.",
      metric: "Compute → Platform → Apps"
    },
    {
      num: "05",
      phase: "Phase 5",
      title: "Write the Standards",
      status: "VISION",
      statusColor: "var(--accent2)",
      desc: "NEXUS becomes the standards body for AI infrastructure. Like TCP/IP for networks. Every AI system in the world routes through protocols we define. Permanent moat.",
      metric: "The protocol layer for AI"
    },
  ];

  return (
    <section id="how-it-works" style={{ padding: "120px 40px", position: "relative", zIndex: 1, background: "rgba(8,15,26,0.5)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 80 }}>
          <span style={{
            display: "inline-block",
            background: "rgba(123,47,255,0.08)", border: "1px solid rgba(123,47,255,0.25)",
            borderRadius: 2, padding: "6px 16px",
            fontFamily: "'Space Mono', monospace", fontSize: 11,
            letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--accent2)",
            marginBottom: 24
          }}>The Entrenchment Formula</span>
          <h2 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            5 Phases to<br />
            <span style={{
              background: "linear-gradient(135deg, var(--accent2), var(--accent3))",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
            }}>Maximum Market Cap</span>
          </h2>
        </div>

        <div style={{ position: "relative" }}>
          {/* Vertical line */}
          <div style={{
            position: "absolute", left: 39, top: 0, bottom: 0, width: 1,
            background: "linear-gradient(180deg, var(--accent), var(--accent2), transparent)"
          }} />

          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {phases.map((p, i) => (
              <div key={i} style={{
                display: "flex", gap: 48, padding: "48px 0",
                borderBottom: i < phases.length - 1 ? "1px solid var(--border)" : "none"
              }}>
                {/* Number circle */}
                <div style={{
                  width: 80, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: "50%",
                    border: "1px solid var(--border)",
                    background: "var(--surface)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700,
                    color: "var(--accent)", zIndex: 1
                  }}>{p.num}</div>
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
                    <span style={{
                      fontFamily: "'Space Mono', monospace", fontSize: 11,
                      color: "var(--muted)", letterSpacing: "0.15em"
                    }}>{p.phase}</span>
                    <span style={{
                      fontSize: 10, padding: "3px 10px", borderRadius: 2,
                      border: `1px solid ${p.statusColor}33`,
                      background: `${p.statusColor}11`,
                      color: p.statusColor, fontFamily: "'Space Mono', monospace",
                      letterSpacing: "0.1em"
                    }}>{p.status}</span>
                  </div>
                  <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12, letterSpacing: "-0.01em" }}>{p.title}</h3>
                  <p style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 16, maxWidth: 580 }}>{p.desc}</p>
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    fontFamily: "'Space Mono', monospace", fontSize: 12,
                    color: "var(--accent)", background: "rgba(0,212,255,0.05)",
                    border: "1px solid rgba(0,212,255,0.15)", borderRadius: 4, padding: "6px 16px"
                  }}>
                    <span style={{ fontSize: 10 }}>▶</span> {p.metric}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
