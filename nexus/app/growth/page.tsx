"use client";
export default function Growth() {
  const strategies = [
    { phase: "0-1K companies", title: "Developer-Led Growth", tactics: ["Free tier with 100K calls/month — zero friction signup", "Open-source SDK on GitHub — SEO + word of mouth", "Dev tutorials: 'Replace your entire AI stack in 10 minutes'", "Hacker News launch post + Product Hunt Day 1"], metric: "Target: 1K signups in 30 days" },
    { phase: "1K-10K companies", title: "Become the Default", tactics: ["Integration marketplace (180+ tools out of box)", "Sponsor key developer newsletters (TLDR, The Pragmatic Engineer)", "Free migration tool from OpenAI/LangChain → NEXUS", "Developer advocates in every major city"], metric: "Target: 10K companies = Standard status" },
    { phase: "10K-100K", title: "Enterprise Lock-In", tactics: ["White-glove onboarding for enterprise ($250K+ ACV)", "NEXUS Certified Developer program", "Annual NEXUS conference (NexusCon)", "Fortune 500 case studies + ROI calculators"], metric: "Target: $10M ARR threshold" },
    { phase: "100K+", title: "Category Domination", tactics: ["Acquire competitors, integrate their users", "NEXUS Protocol — open standard (you own the reference implementation)", "NEXUS University — AI certifications", "Regulatory engagement: define AI infrastructure standards"], metric: "Target: $1B ARR → IPO" },
  ];
  return (
    <div style={{ minHeight: "100vh", background: "#020408", color: "#e8f4ff", padding: "80px 40px", fontFamily: "'Syne', sans-serif",
      backgroundImage: "linear-gradient(rgba(0,212,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.02) 1px, transparent 1px)", backgroundSize: "60px 60px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div style={{ marginBottom: 16, fontFamily: "'Space Mono',monospace", fontSize: 12 }}><a href="/" style={{ color: "#4a6580", textDecoration: "none" }}>← Back to NEXUS</a></div>
        <div style={{ display: "inline-block", background: "rgba(255,45,110,0.08)", border: "1px solid rgba(255,45,110,0.25)", borderRadius: 2, padding: "6px 16px", fontFamily: "'Space Mono',monospace", fontSize: 11, letterSpacing: "0.2em", color: "#ff2d6e", marginBottom: 24 }}>GO-TO-MARKET STRATEGY</div>
        <h1 style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 16 }}>How NEXUS Gets<br /><span style={{ background: "linear-gradient(135deg, #00d4ff, #7b2fff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Everyone To Use It</span></h1>
        <p style={{ color: "#4a6580", fontSize: 13, lineHeight: 1.7, marginBottom: 60, maxWidth: 600, fontFamily: "'Space Mono',monospace" }}>The same playbook used by Stripe, Twilio, and AWS — adapted for the AI era. Start with developers, expand to enterprises, own the standard.</p>
        {strategies.map((s, i) => (
          <div key={i} style={{ background: "#080f1a", border: "1px solid #0d1f35", borderRadius: 12, padding: 36, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", marginBottom: 8 }}>PHASE {i + 1} — {s.phase.toUpperCase()}</div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: "#e8f4ff" }}>{s.title}</h2>
              </div>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, padding: "6px 16px", borderRadius: 4, background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)", color: "#00d4ff", whiteSpace: "nowrap" }}>{s.metric}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
              {s.tactics.map((t, ti) => (
                <div key={ti} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#e8f4ff", lineHeight: 1.6 }}>
                  <span style={{ color: "#00d4ff", flexShrink: 0, marginTop: 2 }}>◆</span>{t}
                </div>
              ))}
            </div>
          </div>
        ))}
        <div style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 12, padding: 36, marginTop: 40, textAlign: "center" }}>
          <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>The Core Insight</h3>
          <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, color: "#4a6580", lineHeight: 1.8, maxWidth: 600, margin: "0 auto" }}>
            You don&apos;t market to companies. You market to the developers inside them. When a developer builds their product on NEXUS, their company becomes a NEXUS customer forever. The developer is your distribution channel.
          </p>
        </div>
      </div>
    </div>
  );
}
