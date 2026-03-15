"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      padding: "0 40px", height: 64,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: scrolled ? "rgba(2,4,8,0.95)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? "1px solid var(--border)" : "none",
      transition: "all 0.3s"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, var(--accent), var(--accent2))", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700, color: "#000" }}>N</div>
        <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: "0.1em" }}>NEXUS</span>
      </div>
      <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
        {[["#primitives","Primitives"],["#how-it-works","How It Works"],["#ecosystem","Ecosystem"],["#pricing","Pricing"]].map(([href, label]) => (
          <a key={label} href={href} style={{ color: "var(--muted)", fontSize: 13, fontWeight: 600, textDecoration: "none", letterSpacing: "0.05em", transition: "color 0.2s", fontFamily: "'Space Mono', monospace" }}
          onMouseEnter={e => (e.currentTarget.style.color = "var(--accent)")}
          onMouseLeave={e => (e.currentTarget.style.color = "var(--muted)")}>{label}</a>
        ))}
        <Link href="/os" style={{ color: "var(--accent2)", fontSize: 13, fontWeight: 700, textDecoration: "none", letterSpacing: "0.05em", fontFamily: "'Space Mono', monospace", padding: "4px 12px", border: "1px solid rgba(123,47,255,0.3)", borderRadius: 4 }}>Business OS</Link>
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <Link href="/auth/login" style={{ padding: "8px 20px", borderRadius: 4, border: "1px solid var(--border)", color: "var(--text)", fontSize: 12, fontWeight: 700, textDecoration: "none", fontFamily: "'Space Mono', monospace", letterSpacing: "0.05em", transition: "all 0.2s" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text)"; }}>SIGN IN</Link>
        <Link href="/auth/signup" style={{ padding: "8px 20px", borderRadius: 4, background: "var(--accent)", color: "#000", fontSize: 12, fontWeight: 700, textDecoration: "none", fontFamily: "'Space Mono', monospace", letterSpacing: "0.05em", transition: "all 0.2s", boxShadow: "0 0 20px rgba(0,212,255,0.3)" }}>START BUILDING</Link>
      </div>
    </nav>
  );
}
