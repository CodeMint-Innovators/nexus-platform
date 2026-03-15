"use client";
export default function CTA() {
  return (
    <section style={{
      padding: "120px 40px", position: "relative", zIndex: 1,
      textAlign: "center", overflow: "hidden"
    }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,212,255,0.06) 0%, transparent 70%)",
        pointerEvents: "none"
      }} />
      <div style={{ maxWidth: 700, margin: "0 auto", position: "relative" }}>
        <h2 style={{
          fontSize: "clamp(40px, 6vw, 80px)", fontWeight: 800,
          lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 24
        }}>
          The window is<br />
          <span style={{
            background: "linear-gradient(135deg, var(--accent), var(--accent2), var(--accent3))",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
          }}>open now.</span>
        </h2>
        <p style={{ color: "var(--muted)", fontSize: 20, lineHeight: 1.7, marginBottom: 48 }}>
          The AI infrastructure race has one winner. Every day you wait,
          someone else is locking in your users.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
          <a href="#pricing" style={{
            padding: "18px 48px", borderRadius: 4,
            background: "var(--accent)", color: "#000",
            fontSize: 13, fontWeight: 700, textDecoration: "none",
            fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em",
            boxShadow: "0 0 60px rgba(0,212,255,0.4)", transition: "all 0.2s"
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 0 80px rgba(0,212,255,0.7)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 0 60px rgba(0,212,255,0.4)"; }}
          >START BUILDING FOR FREE</a>
          <a href="mailto:founders@nexus.ai" style={{
            padding: "18px 48px", borderRadius: 4,
            border: "1px solid var(--border)", color: "var(--text)",
            fontSize: 13, fontWeight: 700, textDecoration: "none",
            fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em",
            transition: "all 0.2s"
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent2)"; e.currentTarget.style.color = "var(--accent2)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text)"; }}
          >TALK TO FOUNDERS</a>
        </div>
      </div>
    </section>
  );
}
