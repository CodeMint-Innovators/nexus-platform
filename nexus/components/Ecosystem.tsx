"use client";
export default function Ecosystem() {
  const integrations = [
    "Salesforce", "Stripe", "HubSpot", "Slack", "Notion", "Linear",
    "GitHub", "Jira", "Zapier", "Postgres", "MongoDB", "Redis",
    "Shopify", "Twilio", "SendGrid", "Datadog", "AWS", "GCP"
  ];

  const marketplace = [
    { name: "ChurnShield", desc: "AI-powered churn prediction", installs: "2.1K", stars: "4.9" },
    { name: "LeadBrain", desc: "Autonomous lead qualification", installs: "1.8K", stars: "4.8" },
    { name: "SupportAI", desc: "Zero-touch customer support", installs: "3.4K", stars: "4.9" },
    { name: "FinanceOps", desc: "Intelligent AP/AR automation", installs: "987", stars: "4.7" },
    { name: "CodeReview+", desc: "AI code review & security", installs: "5.2K", stars: "5.0" },
    { name: "DataMapper", desc: "Schema inference & migration", installs: "1.2K", stars: "4.8" },
  ];

  return (
    <section id="ecosystem" style={{ padding: "120px 40px", position: "relative", zIndex: 1, background: "rgba(8,15,26,0.5)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 80 }}>
          <span style={{
            display: "inline-block",
            background: "rgba(255,45,110,0.08)", border: "1px solid rgba(255,45,110,0.25)",
            borderRadius: 2, padding: "6px 16px",
            fontFamily: "'Space Mono', monospace", fontSize: 11,
            letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--accent3)",
            marginBottom: 24
          }}>Ecosystem</span>
          <h2 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            Everyone Builds on NEXUS.<br />
            <span style={{ color: "var(--accent3)" }}>You Own the Platform.</span>
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 18, marginTop: 20, maxWidth: 560, margin: "20px auto 0" }}>
            Third-party developers build on NEXUS, creating more reasons for companies to never leave.
          </p>
        </div>

        {/* Integrations grid */}
        <div style={{ marginBottom: 80 }}>
          <h3 style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "var(--muted)", letterSpacing: "0.15em", marginBottom: 24, textAlign: "center" }}>
            180+ NATIVE INTEGRATIONS
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            {integrations.map((integ, i) => (
              <div key={i} style={{
                padding: "10px 20px", border: "1px solid var(--border)",
                borderRadius: 4, background: "var(--surface)",
                fontFamily: "'Space Mono', monospace", fontSize: 12,
                color: "var(--muted)", transition: "all 0.2s", cursor: "default"
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--muted)"; }}
              >{integ}</div>
            ))}
          </div>
        </div>

        {/* Marketplace */}
        <h3 style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "var(--muted)", letterSpacing: "0.15em", marginBottom: 24, textAlign: "center" }}>
          MARKETPLACE — BUILT BY DEVELOPERS, REVENUE SHARED WITH NEXUS
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {marketplace.map((app, i) => (
            <div key={i} style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 8, padding: 24, transition: "all 0.2s",
              display: "flex", justifyContent: "space-between", alignItems: "flex-start"
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{app.name}</div>
                <div style={{ color: "var(--muted)", fontSize: 13 }}>{app.desc}</div>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--muted)", marginTop: 12 }}>
                  {app.installs} installs
                </div>
              </div>
              <div style={{
                background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.2)",
                borderRadius: 4, padding: "4px 10px",
                fontFamily: "'Space Mono', monospace", fontSize: 12, color: "var(--accent)"
              }}>★ {app.stars}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
