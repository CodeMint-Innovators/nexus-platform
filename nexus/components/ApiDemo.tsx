"use client";
import { useState } from "react";

const demos = {
  reason: {
    label: "REASON",
    request: `POST /v1/reason
Authorization: Bearer nx_live_...

{
  "query": "Which users are at risk of churning?",
  "context": { "segment": "enterprise", "days": 30 },
  "model": "nexus-pro",
  "output": "structured"
}`,
    response: `{
  "id": "rsn_01j8x...",
  "status": "complete",
  "latency_ms": 312,
  "result": {
    "at_risk_users": 47,
    "confidence": 0.94,
    "top_signals": [
      "Login frequency -68% MoM",
      "Support tickets +3x",
      "Feature adoption stalled"
    ],
    "recommended_action": "trigger_retention_flow"
  },
  "tokens_used": 1847,
  "cost_usd": 0.00184
}`
  },
  remember: {
    label: "REMEMBER",
    request: `POST /v1/memory/store
Authorization: Bearer nx_live_...

{
  "namespace": "user_context",
  "entity_id": "usr_8821",
  "data": {
    "interaction": "Requested enterprise upgrade",
    "sentiment": "positive",
    "intent": "expansion"
  },
  "ttl": null
}`,
    response: `{
  "id": "mem_9k2p...",
  "status": "stored",
  "entity_id": "usr_8821",
  "vector_id": "vec_4412ff",
  "indexed": true,
  "similar_memories": 3,
  "context_window_impact": "+12%",
  "retrieval_score": null,
  "created_at": "2025-03-14T10:22:11Z"
}`
  },
  act: {
    label: "ACT",
    request: `POST /v1/act
Authorization: Bearer nx_live_...

{
  "intent": "schedule_followup_call",
  "params": {
    "user_id": "usr_8821",
    "priority": "high",
    "context": "expansion_opportunity"
  },
  "tools": ["calendar", "crm", "email"],
  "confirm_before": false
}`,
    response: `{
  "id": "act_7mx1...",
  "status": "completed",
  "actions_taken": [
    { "tool": "crm", "action": "flagged_expansion", "ok": true },
    { "tool": "calendar", "action": "created_event", "ok": true },
    { "tool": "email", "action": "sent_intro", "ok": true }
  ],
  "total_duration_ms": 890,
  "human_review_required": false
}`
  }
};

export default function ApiDemo() {
  const [active, setActive] = useState<"reason" | "remember" | "act">("reason");
  const demo = demos[active];

  return (
    <section id="docs" style={{ padding: "120px 40px", position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <span style={{
          display: "inline-block",
          background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.25)",
          borderRadius: 2, padding: "6px 16px",
          fontFamily: "'Space Mono', monospace", fontSize: 11,
          letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--accent)",
          marginBottom: 24
        }}>Live API Reference</span>
        <h2 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
          Three Calls.<br />Your Entire AI Stack.
        </h2>
      </div>

      {/* Tab switcher */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, justifyContent: "center" }}>
        {(["reason", "remember", "act"] as const).map(tab => (
          <button key={tab} onClick={() => setActive(tab)} style={{
            padding: "10px 28px", borderRadius: 4, cursor: "pointer",
            fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700,
            letterSpacing: "0.1em", transition: "all 0.2s", border: "1px solid",
            borderColor: active === tab ? "var(--accent)" : "var(--border)",
            background: active === tab ? "rgba(0,212,255,0.1)" : "transparent",
            color: active === tab ? "var(--accent)" : "var(--muted)"
          }}>{tab.toUpperCase()}</button>
        ))}
      </div>

      {/* Code panels */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {[
          { title: "REQUEST", content: demo.request, color: "var(--accent)" },
          { title: "RESPONSE", content: demo.response, color: "#00ff88" }
        ].map((panel, i) => (
          <div key={i} style={{
            background: "#030810", border: "1px solid var(--border)",
            borderRadius: 8, overflow: "hidden"
          }}>
            <div style={{
              background: "var(--surface)", padding: "10px 20px",
              borderBottom: "1px solid var(--border)",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span style={{
                fontFamily: "'Space Mono', monospace", fontSize: 11,
                color: panel.color, letterSpacing: "0.15em"
              }}>{panel.title}</span>
              {i === 1 && <span style={{
                fontSize: 10, padding: "2px 8px", borderRadius: 2,
                background: "rgba(0,255,136,0.1)", color: "#00ff88",
                fontFamily: "'Space Mono', monospace", border: "1px solid rgba(0,255,136,0.2)"
              }}>200 OK</span>}
            </div>
            <pre style={{
              margin: 0, padding: 24,
              fontFamily: "'Space Mono', monospace", fontSize: 12,
              lineHeight: 1.8, color: "var(--text)", overflowX: "auto",
              whiteSpace: "pre-wrap"
            }}>{panel.content}</pre>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 48 }}>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: "var(--muted)", marginBottom: 20 }}>
          Full documentation → docs.nexus.ai
        </p>
      </div>
    </section>
  );
}
