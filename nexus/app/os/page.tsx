"use client";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Agent = { id: string; name: string; role: string; description: string; vertical: string; tools: string[]; is_active: boolean };
type Run = { id: string; agent_id: string; input: string; output: string; tokens_used: number; duration_ms: number; memory_updates: number; created_at: string };
type FlywheelData = { agent_runs: number; memory_nodes: number; flywheel_events: number; data_moat_strength: string; recent_runs: Run[] };

const VERTICAL_COLORS: Record<string, string> = { sales: "#00d4ff", support: "#00ff88", finance: "#febc2e", ops: "#7b2fff", hr: "#ff2d6e" };
const VERTICAL_ICONS: Record<string, string> = { sales: "💼", support: "🎧", finance: "📊", ops: "⚙️", hr: "👥" };

const MODULES = [
  { id: "sales", name: "Sales OS", desc: "Lead qualification, outreach, pipeline automation", icon: "💼", color: "#00d4ff", active: true },
  { id: "support", name: "Support OS", desc: "Ticket resolution, escalation, knowledge base", icon: "🎧", color: "#00ff88", active: true },
  { id: "finance", name: "Finance OS", desc: "Anomaly detection, reporting, forecasting", icon: "📊", color: "#febc2e", active: true },
  { id: "ops", name: "Ops OS", desc: "Workflow automation, bottleneck detection", icon: "⚙️", color: "#7b2fff", active: true },
  { id: "hr", name: "HR OS", desc: "Hiring, onboarding, performance tracking", icon: "👥", color: "#ff2d6e", active: false },
  { id: "marketing", name: "Marketing OS", desc: "Content, campaigns, attribution", icon: "📣", color: "#ff9500", active: false },
];

export default function BusinessOS() {
  const [tab, setTab] = useState<"command" | "agents" | "memory" | "flywheel" | "modules">("command");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [flywheel, setFlywheel] = useState<FlywheelData | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ output: string; steps: { type: string; content: string; toolName?: string }[]; tokens_used: number; memory_updates: number; duration_ms: number } | null>(null);
  const [memories, setMemories] = useState<{ id: string; namespace: string; content: string; entity_id: string; created_at: string }[]>([]);
  const [token, setToken] = useState("");
  const router = useRouter();

  const loadData = useCallback(async (tok: string) => {
    const [agRes, flyRes, memRes] = await Promise.all([
      fetch('/api/v1/agent', { headers: { Authorization: `Bearer ${tok}` } }),
      fetch('/api/v1/flywheel', { headers: { Authorization: `Bearer ${tok}` } }),
      fetch('/api/v1/memory?limit=20', { headers: { Authorization: `Bearer ${tok}` } })
    ]);
    if (agRes.ok) { const d = await agRes.json(); setAgents(d.agents || []); if (d.agents?.length) setSelectedAgent(d.agents[0]); }
    if (flyRes.ok) { const d = await flyRes.json(); setFlywheel(d.flywheel); }
    if (memRes.ok) { const d = await memRes.json(); setMemories(d.memories || []); }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push('/auth/login'); return; }
      setToken(session.access_token);
      loadData(session.access_token);
    });
  }, [router, loadData]);

  const runAgentCall = async () => {
    if (!selectedAgent || !input.trim()) return;
    setRunning(true); setResult(null);
    const res = await fetch('/api/v1/agent', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ agent_id: selectedAgent.id, input })
    });
    const data = await res.json();
    if (res.ok) { setResult(data); loadData(token); }
    else setResult({ output: data.error || 'Run failed', steps: [], tokens_used: 0, memory_updates: 0, duration_ms: 0 });
    setRunning(false);
  };

  const card: React.CSSProperties = { background: "#080f1a", border: "1px solid #0d1f35", borderRadius: 10, padding: 24 };
  const tabBtn = (t: string): React.CSSProperties => ({
    padding: "8px 18px", borderRadius: 4, cursor: "pointer",
    fontFamily: "'Space Mono',monospace", fontSize: 11, fontWeight: 700,
    letterSpacing: "0.05em", border: "1px solid",
    borderColor: tab === t ? "#00d4ff" : "#0d1f35",
    background: tab === t ? "rgba(0,212,255,0.1)" : "transparent",
    color: tab === t ? "#00d4ff" : "#4a6580", transition: "all 0.2s"
  });

  return (
    <div style={{ minHeight: "100vh", background: "#020408", color: "#e8f4ff", fontFamily: "'Syne',sans-serif",
      backgroundImage: "linear-gradient(rgba(0,212,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.02) 1px,transparent 1px)", backgroundSize: "60px 60px" }}>

      {/* Top nav */}
      <div style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(2,4,8,0.95)", backdropFilter: "blur(20px)", borderBottom: "1px solid #0d1f35", padding: "0 40px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: 5, background: "linear-gradient(135deg,#00d4ff,#7b2fff)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Mono',monospace", fontSize: 11, fontWeight: 700, color: "#000" }}>N</div>
            <span style={{ fontWeight: 800, fontSize: 14, letterSpacing: "0.1em", color: "#e8f4ff" }}>NEXUS</span>
          </Link>
          <span style={{ color: "#0d1f35" }}>|</span>
          <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#00d4ff", letterSpacing: "0.1em" }}>BUSINESS OS</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {flywheel && (
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580" }}>
              <span><span style={{ color: "#00d4ff" }}>{flywheel.agent_runs}</span> runs</span>
              <span><span style={{ color: "#7b2fff" }}>{flywheel.memory_nodes}</span> memories</span>
              <span style={{ color: "#00ff88" }}>Moat: {flywheel.data_moat_strength}</span>
            </div>
          )}
          <Link href="/dashboard" style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", textDecoration: "none", padding: "6px 14px", border: "1px solid #0d1f35", borderRadius: 4 }}>Dashboard →</Link>
        </div>
      </div>

      <div style={{ padding: "32px 40px", maxWidth: 1300, margin: "0 auto" }}>
        {/* Tab bar */}
        <div style={{ display: "flex", gap: 8, marginBottom: 32, flexWrap: "wrap" }}>
          {[["command","⚡ Command Center"],["agents","🤖 Agents"],["memory","🧠 Memory"],["flywheel","🔄 Flywheel"],["modules","🧩 Modules"]].map(([t, label]) => (
            <button key={t} onClick={() => setTab(t as typeof tab)} style={tabBtn(t)}>{label}</button>
          ))}
        </div>

        {/* COMMAND CENTER */}
        {tab === "command" && (
          <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 24 }}>
            <div>
              {/* Agent selector */}
              <div style={{ ...card, marginBottom: 16 }}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", letterSpacing: "0.15em", marginBottom: 16 }}>SELECT AGENT</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {agents.map(a => (
                    <div key={a.id} onClick={() => setSelectedAgent(a)} style={{
                      padding: "12px 14px", borderRadius: 8, cursor: "pointer",
                      border: `1px solid ${selectedAgent?.id === a.id ? VERTICAL_COLORS[a.vertical] || "#00d4ff" : "#0d1f35"}`,
                      background: selectedAgent?.id === a.id ? `${VERTICAL_COLORS[a.vertical] || "#00d4ff"}10` : "transparent",
                      transition: "all 0.2s"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 18 }}>{VERTICAL_ICONS[a.vertical] || "🤖"}</span>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{a.name}</div>
                          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580" }}>{a.description}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {agents.length === 0 && <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>No agents yet. Agents are seeded automatically.</div>}
                </div>
              </div>

              {/* Input */}
              {selectedAgent && (
                <div style={card}>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", letterSpacing: "0.15em", marginBottom: 12 }}>
                    SEND TO {selectedAgent.name.toUpperCase()}
                  </div>
                  <textarea value={input} onChange={e => setInput(e.target.value)}
                    placeholder={`Tell ${selectedAgent.name} what to do...`}
                    style={{ width: "100%", height: 120, padding: 14, borderRadius: 6, background: "#020408", border: "1px solid #0d1f35", color: "#e8f4ff", fontFamily: "'Space Mono',monospace", fontSize: 12, resize: "vertical", outline: "none", lineHeight: 1.6 }} />
                  <button onClick={runAgentCall} disabled={running || !input.trim()} style={{
                    marginTop: 12, width: "100%", padding: 14, borderRadius: 6, border: "none",
                    background: running ? "#0d1f35" : VERTICAL_COLORS[selectedAgent.vertical] || "#00d4ff",
                    color: running ? "#4a6580" : "#000",
                    fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 700, cursor: running ? "not-allowed" : "pointer"
                  }}>{running ? "⚡ AGENT RUNNING..." : `▶ RUN ${selectedAgent.name.toUpperCase()}`}</button>
                </div>
              )}
            </div>

            {/* Output panel */}
            <div>
              {result ? (
                <div style={card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#00ff88", letterSpacing: "0.15em" }}>✓ RUN COMPLETE</div>
                    <div style={{ display: "flex", gap: 16, fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580" }}>
                      <span>{result.tokens_used} tokens</span>
                      <span>{result.duration_ms}ms</span>
                      <span style={{ color: "#7b2fff" }}>+{result.memory_updates} memories</span>
                    </div>
                  </div>

                  {/* Steps */}
                  {result.steps.length > 0 && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", letterSpacing: "0.1em", marginBottom: 12 }}>EXECUTION TRACE</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {result.steps.slice(0, 6).map((s, i) => (
                          <div key={i} style={{ display: "flex", gap: 10, padding: "8px 12px", background: "#020408", borderRadius: 6, borderLeft: `2px solid ${s.type === 'tool_call' ? "#febc2e" : s.type === 'memory_read' ? "#7b2fff" : "#00d4ff"}` }}>
                            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: s.type === 'tool_call' ? "#febc2e" : s.type === 'memory_read' ? "#7b2fff" : "#00d4ff", minWidth: 80 }}>{s.type}</span>
                            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.toolName ? `→ ${s.toolName}: ` : ""}{s.content.substring(0, 120)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", letterSpacing: "0.1em", marginBottom: 12 }}>AGENT OUTPUT</div>
                  <div style={{ background: "#020408", borderRadius: 8, padding: 20, fontFamily: "'Space Mono',monospace", fontSize: 13, lineHeight: 1.8, color: "#e8f4ff", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {result.output}
                  </div>
                </div>
              ) : (
                <div style={{ ...card, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
                  <div style={{ fontSize: 48, marginBottom: 20 }}>⚡</div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, color: "#4a6580", textAlign: "center" }}>
                    Select an agent and give it a task.<br />Every run feeds the data flywheel.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* AGENTS */}
        {tab === "agents" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Your Agent Army</h2>
                <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>Each agent has persistent memory and grows smarter with every run.</p>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
              {agents.map(a => (
                <div key={a.id} style={{ ...card, borderColor: `${VERTICAL_COLORS[a.vertical] || "#0d1f35"}40` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${VERTICAL_COLORS[a.vertical] || "#0d1f35"}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{VERTICAL_ICONS[a.vertical] || "🤖"}</div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 16 }}>{a.name}</div>
                        <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: VERTICAL_COLORS[a.vertical] || "#4a6580" }}>{a.vertical.toUpperCase()}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 2, background: "rgba(0,255,136,0.1)", color: "#00ff88", fontFamily: "'Space Mono',monospace", border: "1px solid rgba(0,255,136,0.2)" }}>ACTIVE</span>
                  </div>
                  <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580", lineHeight: 1.6, marginBottom: 16 }}>{a.description}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                    {(a.tools || []).map(t => (
                      <span key={t} style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, padding: "3px 8px", borderRadius: 2, background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", color: "#4a6580" }}>{t}</span>
                    ))}
                  </div>
                  <button onClick={() => { setSelectedAgent(a); setTab("command"); }} style={{ width: "100%", padding: "10px", borderRadius: 6, border: `1px solid ${VERTICAL_COLORS[a.vertical] || "#0d1f35"}`, background: "transparent", color: VERTICAL_COLORS[a.vertical] || "#e8f4ff", fontFamily: "'Space Mono',monospace", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                    RUN THIS AGENT →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MEMORY */}
        {tab === "memory" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Memory Graph</h2>
              <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>Every agent run auto-stores context here. The more you use NEXUS, the smarter it gets. This is the moat.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {memories.length === 0 ? (
                <div style={{ ...card, gridColumn: "1/-1", textAlign: "center", padding: 48 }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🧠</div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, color: "#4a6580" }}>No memories yet. Run an agent to start building your data moat.</div>
                </div>
              ) : memories.map((m, i) => (
                <div key={i} style={{ ...card, borderColor: "#0d1f35" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#7b2fff" }}>{m.namespace}</span>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580" }}>{new Date(m.created_at).toLocaleDateString()}</span>
                  </div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#e8f4ff", lineHeight: 1.6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical" }}>{m.content}</div>
                  <div style={{ marginTop: 10, fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580" }}>ID: {m.entity_id.substring(0, 20)}...</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FLYWHEEL */}
        {tab === "flywheel" && flywheel && (
          <div>
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Data Flywheel</h2>
              <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>Every action feeds the moat. Every user makes NEXUS smarter. This is the compounding moat.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
              {[
                { label: "AGENT RUNS", value: flywheel.agent_runs, color: "#00d4ff", icon: "⚡" },
                { label: "MEMORY NODES", value: flywheel.memory_nodes, color: "#7b2fff", icon: "🧠" },
                { label: "FLYWHEEL EVENTS", value: flywheel.flywheel_events, color: "#febc2e", icon: "🔄" },
                { label: "DATA MOAT", value: flywheel.data_moat_strength, color: "#00ff88", icon: "🛡️" },
              ].map((s, i) => (
                <div key={i} style={card}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", letterSpacing: "0.1em" }}>{s.label}</span>
                    <span>{s.icon}</span>
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Flywheel diagram */}
            <div style={{ ...card, textAlign: "center", padding: 48 }}>
              <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 32 }}>The Self-Reinforcing Loop</h3>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, flexWrap: "wrap" }}>
                {[
                  { label: "Users Run Agents", color: "#00d4ff" },
                  { label: "→", color: "#4a6580" },
                  { label: "Data Stored in Memory", color: "#7b2fff" },
                  { label: "→", color: "#4a6580" },
                  { label: "Agents Get Smarter", color: "#00ff88" },
                  { label: "→", color: "#4a6580" },
                  { label: "Users Get More Value", color: "#febc2e" },
                  { label: "→", color: "#4a6580" },
                  { label: "Can't Leave NEXUS", color: "#ff2d6e" },
                ].map((item, i) => (
                  <div key={i} style={{ fontFamily: item.label === "→" ? "'Space Mono',monospace" : "'Syne',sans-serif", fontSize: item.label === "→" ? 20 : 14, fontWeight: item.label === "→" ? 400 : 700, color: item.color, padding: item.label === "→" ? "0 8px" : "10px 16px", borderRadius: item.label !== "→" ? 8 : 0, border: item.label !== "→" ? `1px solid ${item.color}33` : "none", background: item.label !== "→" ? `${item.color}0a` : "none" }}>{item.label}</div>
                ))}
              </div>
            </div>

            {flywheel.recent_runs.length > 0 && (
              <div style={{ ...card, marginTop: 16 }}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", letterSpacing: "0.15em", marginBottom: 16 }}>RECENT FLYWHEEL ACTIVITY</div>
                {flywheel.recent_runs.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 16, padding: "10px 0", borderBottom: "1px solid #0d1f35" }}>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#00d4ff", minWidth: 100 }}>{r.id.substring(0, 12)}</span>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#e8f4ff", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.input?.substring(0, 60)}...</span>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#7b2fff" }}>+{r.memory_updates} mem</span>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580" }}>{r.duration_ms}ms</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MODULES */}
        {tab === "modules" && (
          <div>
            <div style={{ marginBottom: 32 }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Business OS Modules</h2>
              <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>Plug-and-play vertical agents. Each one is a complete AI department.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {MODULES.map((m, i) => (
                <div key={i} style={{ ...card, opacity: m.active ? 1 : 0.5, borderColor: m.active ? `${m.color}30` : "#0d1f35" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 10, background: `${m.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{m.icon}</div>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, padding: "3px 10px", borderRadius: 2,
                      background: m.active ? "rgba(0,255,136,0.1)" : "rgba(74,101,128,0.1)",
                      color: m.active ? "#00ff88" : "#4a6580",
                      border: `1px solid ${m.active ? "rgba(0,255,136,0.2)" : "rgba(74,101,128,0.2)"}` }}>
                      {m.active ? "INSTALLED" : "COMING SOON"}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 8 }}>{m.name}</h3>
                  <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580", lineHeight: 1.6 }}>{m.desc}</p>
                  {m.active && (
                    <button onClick={() => setTab("command")} style={{ marginTop: 16, width: "100%", padding: "10px", borderRadius: 6, border: `1px solid ${m.color}`, background: "transparent", color: m.color, fontFamily: "'Space Mono',monospace", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                      OPEN MODULE →
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
