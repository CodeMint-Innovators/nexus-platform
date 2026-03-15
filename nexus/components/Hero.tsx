"use client";
import { useEffect, useState } from "react";

export default function Hero() {
  const [typed, setTyped] = useState("");
  const full = "nexus.reason({ query }).remember().act()";
  
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      if (i <= full.length) { setTyped(full.slice(0, i)); i++; }
      else clearInterval(t);
    }, 50);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "120px 40px 80px", position: "relative", zIndex: 1, textAlign: "center"
    }}>
      {/* Badge */}
      <div style={{ marginBottom: 32, opacity: 0, animation: "fadeUp 0.6s ease 0.2s forwards" }}>
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.25)",
          borderRadius: 2, padding: "6px 16px",
          fontFamily: "'Space Mono', monospace", fontSize: 11,
          letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--accent)"
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", display: "inline-block", animation: "pulse-glow 2s infinite" }} />
          Phase 1 Live — AI Memory Layer Now Available
        </span>
      </div>

      {/* Headline */}
      <h1 style={{
        fontSize: "clamp(52px, 8vw, 110px)", fontWeight: 800, lineHeight: 1.0,
        letterSpacing: "-0.02em", marginBottom: 32,
        opacity: 0, animation: "fadeUp 0.8s ease 0.3s forwards"
      }}>
        The Layer<br />
        <span style={{
          background: "linear-gradient(135deg, var(--accent) 0%, var(--accent2) 60%, var(--accent3) 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
        }}>Everything Runs On</span>
      </h1>

      <p style={{
        fontSize: "clamp(16px, 2vw, 22px)", color: "var(--muted)", maxWidth: 640,
        lineHeight: 1.7, marginBottom: 48,
        opacity: 0, animation: "fadeUp 0.8s ease 0.4s forwards"
      }}>
        NEXUS provides AI reasoning, memory, and action as infrastructure primitives.
        Every company that builds on NEXUS can&apos;t leave. That&apos;s the point.
      </p>

      {/* CTA buttons */}
      <div style={{
        display: "flex", gap: 16, marginBottom: 64,
        opacity: 0, animation: "fadeUp 0.8s ease 0.5s forwards"
      }}>
        <a href="#pricing" style={{
          padding: "16px 36px", borderRadius: 4,
          background: "var(--accent)", color: "#000",
          fontSize: 13, fontWeight: 700, textDecoration: "none",
          fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em",
          boxShadow: "0 0 40px rgba(0,212,255,0.35)", transition: "all 0.2s"
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 60px rgba(0,212,255,0.6)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 0 40px rgba(0,212,255,0.35)"; }}
        >GET API KEY — FREE</a>
        <a href="#how-it-works" style={{
          padding: "16px 36px", borderRadius: 4,
          border: "1px solid var(--border)", color: "var(--text)",
          fontSize: 13, fontWeight: 700, textDecoration: "none",
          fontFamily: "'Space Mono', monospace", letterSpacing: "0.08em",
          transition: "all 0.2s"
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text)"; }}
        >VIEW ARCHITECTURE</a>
      </div>

      {/* Code terminal */}
      <div style={{
        width: "100%", maxWidth: 680,
        background: "#030810", border: "1px solid var(--border)",
        borderRadius: 8, overflow: "hidden",
        opacity: 0, animation: "fadeUp 0.8s ease 0.6s forwards",
        boxShadow: "0 40px 80px rgba(0,0,0,0.5), 0 0 60px rgba(0,212,255,0.05)"
      }}>
        <div style={{
          background: "var(--surface)", padding: "10px 16px",
          display: "flex", alignItems: "center", gap: 8,
          borderBottom: "1px solid var(--border)"
        }}>
          {["#ff5f57","#febc2e","#28c840"].map((c,i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
          ))}
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--muted)", marginLeft: 8 }}>
            nexus_quickstart.js
          </span>
        </div>
        <div style={{ padding: "24px 28px", textAlign: "left", fontFamily: "'Space Mono', monospace", fontSize: 13, lineHeight: 2 }}>
          <div style={{ color: "var(--muted)" }}>{`// Initialize NEXUS — 3 lines to infinite scale`}</div>
          <div>
            <span style={{ color: "var(--accent2)" }}>import</span>
            <span style={{ color: "var(--text)" }}> {"{ Nexus }"} </span>
            <span style={{ color: "var(--accent2)" }}>from</span>
            <span style={{ color: "#ff9500)" }}> &apos;@nexus/core&apos;</span>
          </div>
          <div><span style={{ color: "var(--muted)" }}>const</span> <span style={{ color: "var(--accent)" }}>nx</span> = <span style={{ color: "var(--accent2)" }}>new</span> Nexus(<span style={{ color: "#ff9500" }}>&apos;YOUR_API_KEY&apos;</span>)</div>
          <div style={{ color: "var(--text)" }}>
            <span style={{ color: "var(--muted)" }}>const</span> <span style={{ color: "var(--accent)" }}>result</span> = <span style={{ color: "var(--muted)" }}>await</span> nx.{typed}
            <span style={{ animation: "blink 1s infinite" }}>█</span>
          </div>
          <div style={{ marginTop: 8, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
            <span style={{ color: "#00ff88" }}>✓</span>
            <span style={{ color: "var(--muted)" }}> Reasoning, memory, actions — all in one call</span>
          </div>
        </div>
      </div>

      {/* Trusted by */}
      <div style={{ marginTop: 64, opacity: 0, animation: "fadeUp 0.8s ease 0.8s forwards" }}>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--muted)", letterSpacing: "0.2em", marginBottom: 24 }}>
          TRUSTED BY TEAMS AT
        </p>
        <div style={{ display: "flex", gap: 40, justifyContent: "center", flexWrap: "wrap" }}>
          {["Acme Corp", "Quantum AI", "Vertex Labs", "NeuralStack", "DataForge", "Synthex"].map(co => (
            <span key={co} style={{
              fontFamily: "'Space Mono', monospace", fontSize: 12,
              color: "var(--muted)", opacity: 0.6, fontWeight: 700, letterSpacing: "0.1em"
            }}>{co}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
