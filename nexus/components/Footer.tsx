"use client";
export default function Footer() {
  const links = {
    "Product": ["Primitives", "How It Works", "Pricing", "Changelog", "Status"],
    "Developers": ["Documentation", "API Reference", "SDK", "Examples", "Community"],
    "Company": ["About", "Blog", "Careers", "Press", "Contact"],
    "Legal": ["Privacy", "Terms", "Security", "SOC 2", "GDPR"],
  };

  return (
    <footer style={{
      borderTop: "1px solid var(--border)", padding: "80px 40px 40px",
      position: "relative", zIndex: 1
    }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 48, marginBottom: 64 }}>
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 6,
                background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'Space Mono', monospace", fontSize: 14, fontWeight: 700, color: "#000"
              }}>N</div>
              <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: "0.1em" }}>NEXUS</span>
            </div>
            <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.7, maxWidth: 260, marginBottom: 24 }}>
              The AI infrastructure layer every company runs on. Built to be inescapable. Designed to scale to $10T.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              {["𝕏", "⌂", "◈"].map((icon, i) => (
                <div key={i} style={{
                  width: 34, height: 34, borderRadius: 4,
                  border: "1px solid var(--border)", display: "flex",
                  alignItems: "center", justifyContent: "center",
                  color: "var(--muted)", cursor: "pointer", fontSize: 14,
                  transition: "all 0.2s"
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--muted)"; }}
                >{icon}</div>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <div style={{
                fontFamily: "'Space Mono', monospace", fontSize: 11,
                color: "var(--muted)", letterSpacing: "0.15em",
                textTransform: "uppercase", marginBottom: 20, fontWeight: 700
              }}>{category}</div>
              <ul style={{ listStyle: "none" }}>
                {items.map(item => (
                  <li key={item} style={{ marginBottom: 10 }}>
                    <a href="#" style={{
                      color: "var(--muted)", fontSize: 13, textDecoration: "none",
                      transition: "color 0.2s"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = "var(--text)"; }}
                    onMouseLeave={e => { e.currentTarget.style.color = "var(--muted)"; }}
                    >{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: "1px solid var(--border)", paddingTop: 32,
          display: "flex", justifyContent: "space-between", alignItems: "center"
        }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--muted)" }}>
            © 2025 NEXUS AI, Inc. — The layer everything runs on.
          </span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00ff88" }} />
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--muted)" }}>
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
