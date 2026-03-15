"use client";
import { useState } from "react";

export default function Pricing() {
  const [annual, setAnnual] = useState(false);

  const plans = [
    {
      name: "BUILDER",
      price: 0,
      period: "forever",
      desc: "Get your product built on NEXUS. The lock-in starts here.",
      features: [
        "100K API calls / month",
        "1GB persistent memory",
        "5 active agents",
        "Community support",
        "Full SDK access",
        "Marketplace access",
      ],
      cta: "START FREE",
      featured: false
    },
    {
      name: "GROWTH",
      price: annual ? 199 : 249,
      period: "/ month",
      desc: "For companies going to production. This is where you scale.",
      features: [
        "10M API calls / month",
        "100GB persistent memory",
        "Unlimited agents",
        "Priority support (4hr SLA)",
        "Analytics dashboard",
        "Custom model fine-tuning",
        "SSO + RBAC",
      ],
      cta: "START SCALING",
      featured: true
    },
    {
      name: "ENTERPRISE",
      price: null,
      period: "custom",
      desc: "For companies that can't afford to leave NEXUS. (None of them can.)",
      features: [
        "Unlimited everything",
        "Dedicated infrastructure",
        "Custom SLA (99.999%)",
        "On-prem deployment",
        "NEXUS Architect support",
        "Source code escrow",
        "Executive sponsor",
      ],
      cta: "CONTACT SALES",
      featured: false
    }
  ];

  return (
    <section id="pricing" style={{ padding: "120px 40px", position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <span style={{
          display: "inline-block",
          background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.25)",
          borderRadius: 2, padding: "6px 16px",
          fontFamily: "'Space Mono', monospace", fontSize: 11,
          letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--accent)",
          marginBottom: 24
        }}>Pricing</span>
        <h2 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: 32 }}>
          Start Free.<br />Scale to Billions.
        </h2>
        
        {/* Toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, justifyContent: "center" }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: !annual ? "var(--text)" : "var(--muted)" }}>MONTHLY</span>
          <div onClick={() => setAnnual(!annual)} style={{
            width: 48, height: 24, borderRadius: 12,
            background: annual ? "var(--accent)" : "var(--border)",
            cursor: "pointer", position: "relative", transition: "background 0.3s"
          }}>
            <div style={{
              width: 18, height: 18, borderRadius: "50%", background: "#fff",
              position: "absolute", top: 3,
              left: annual ? 27 : 3, transition: "left 0.3s"
            }} />
          </div>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, color: annual ? "var(--text)" : "var(--muted)" }}>
            ANNUAL <span style={{ color: "#00ff88" }}>-20%</span>
          </span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, alignItems: "stretch" }}>
        {plans.map((plan, i) => (
          <div key={i} style={{
            background: "var(--surface)",
            border: `1px solid ${plan.featured ? "var(--accent)" : "var(--border)"}`,
            borderRadius: 12, padding: 40,
            position: "relative", overflow: "hidden",
            boxShadow: plan.featured ? "0 0 60px rgba(0,212,255,0.1)" : "none"
          }}>
            {plan.featured && (
              <>
                <div style={{
                  position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
                  background: "var(--accent)", color: "#000",
                  fontFamily: "'Space Mono', monospace", fontSize: 10, fontWeight: 700,
                  letterSpacing: "0.15em", padding: "4px 20px", borderRadius: "0 0 8px 8px"
                }}>MOST POPULAR</div>
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: 1,
                  background: "linear-gradient(90deg, transparent, var(--accent), transparent)"
                }} />
              </>
            )}
            
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 13, fontWeight: 700, letterSpacing: "0.15em", color: "var(--muted)", marginBottom: 16, marginTop: plan.featured ? 16 : 0 }}>{plan.name}</div>
            
            <div style={{ marginBottom: 16 }}>
              {plan.price === null ? (
                <span style={{ fontSize: 40, fontWeight: 800 }}>Custom</span>
              ) : plan.price === 0 ? (
                <span style={{ fontSize: 40, fontWeight: 800 }}>Free</span>
              ) : (
                <span>
                  <span style={{ fontSize: 40, fontWeight: 800 }}>${plan.price}</span>
                  <span style={{ color: "var(--muted)", fontSize: 14, fontFamily: "'Space Mono', monospace" }}>{plan.period}</span>
                </span>
              )}
            </div>
            
            <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.6, marginBottom: 32 }}>{plan.desc}</p>
            
            <ul style={{ listStyle: "none", marginBottom: 36 }}>
              {plan.features.map((f, fi) => (
                <li key={fi} style={{ display: "flex", gap: 10, padding: "7px 0", fontSize: 13, color: "var(--text)", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                  <span style={{ color: "var(--accent)", fontWeight: 700 }}>✓</span>
                  {f}
                </li>
              ))}
            </ul>

            <button style={{
              width: "100%", padding: "14px 0", borderRadius: 4, cursor: "pointer",
              fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700,
              letterSpacing: "0.1em", transition: "all 0.2s", border: "none",
              background: plan.featured ? "var(--accent)" : "transparent",
              color: plan.featured ? "#000" : "var(--text)",
              outline: plan.featured ? "none" : "1px solid var(--border)",
              boxShadow: plan.featured ? "0 0 30px rgba(0,212,255,0.3)" : "none"
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
            >{plan.cta}</button>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 48, fontFamily: "'Space Mono', monospace", fontSize: 12, color: "var(--muted)" }}>
        All plans include: SOC 2 Type II · GDPR compliant · 99.9% uptime SLA · No credit card required for free tier
      </div>
    </section>
  );
}
