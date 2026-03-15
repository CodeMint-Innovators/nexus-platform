"use client";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

type UsageData = {
  total_calls: number; total_tokens: number; total_cost_usd: string;
  by_endpoint: Record<string, number>; by_day: Record<string, number>;
  recent: Array<{ id: string; endpoint: string; status: string; tokens_used: number; latency_ms: number; cost_usd: string; created_at: string }>;
  org?: { plan: string; api_call_limit: number };
};
type ApiKey = { id: string; name: string; key_prefix: string; is_active: boolean; last_used_at: string; created_at: string };

const ENDPOINT_COLORS: Record<string, string> = {
  reason: "#00d4ff", remember: "#7b2fff", act: "#ff2d6e",
  classify: "#00ff88", summarize: "#febc2e", extract: "#ff9500", generate: "#c77dff", chat: "#4cc9f0", score: "#f72585"
};

const ALL_ENDPOINTS = [
  { name: "reason", desc: "Multi-step AI reasoning & analysis", method: "POST", path: "/v1/reason" },
  { name: "remember", desc: "Persistent vector memory store/retrieve", method: "POST", path: "/v1/memory" },
  { name: "act", desc: "Autonomous agent with tool calling", method: "POST", path: "/v1/act" },
  { name: "classify", desc: "Text classification into labels", method: "POST", path: "/v1/classify" },
  { name: "summarize", desc: "Smart document summarization", method: "POST", path: "/v1/summarize" },
  { name: "extract", desc: "Structured data extraction", method: "POST", path: "/v1/extract" },
  { name: "generate", desc: "Content & copy generation", method: "POST", path: "/v1/generate" },
  { name: "chat", desc: "Multi-turn conversational AI", method: "POST", path: "/v1/chat" },
  { name: "score", desc: "AI quality scoring & feedback", method: "POST", path: "/v1/score" },
];

export default function Dashboard() {
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKey, setNewKey] = useState("");
  const [creating, setCreating] = useState(false);
  const [tab, setTab] = useState<"overview" | "keys" | "endpoints" | "playground">("overview");
  const [playEndpoint, setPlayEndpoint] = useState("reason");
  const [playInput, setPlayInput] = useState('{\n  "query": "What are the key trends in AI infrastructure?",\n  "output": "structured"\n}');
  const [playOutput, setPlayOutput] = useState("");
  const [playLoading, setPlayLoading] = useState(false);
  const router = useRouter();

  const loadData = useCallback(async (token: string) => {
    const [uRes, kRes] = await Promise.all([
      fetch('/api/v1/usage', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/v1/keys', { headers: { Authorization: `Bearer ${token}` } })
    ]);
    if (uRes.ok) setUsage(await uRes.json());
    if (kRes.ok) { const d = await kRes.json(); setKeys(d.keys || []); }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push('/auth/login'); return; }
      setUser(session.user);
      loadData(session.access_token);
    });
  }, [router, loadData]);

  const createKey = async () => {
    setCreating(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const res = await fetch('/api/v1/keys', { method: 'POST', headers: { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newKeyName || 'New Key' }) });
    const data = await res.json();
    if (data.key) { setNewKey(data.key); loadData(session.access_token); }
    setCreating(false); setNewKeyName("");
  };

  const runPlayground = async () => {
    setPlayLoading(true); setPlayOutput("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || keys.length === 0) { setPlayOutput('{"error": "No API key found. Create one in the Keys tab first."}'); setPlayLoading(false); return; }
      const body = JSON.parse(playInput);
      const path = ALL_ENDPOINTS.find(e => e.name === playEndpoint)?.path || '/v1/reason';
      const res = await fetch(`/api${path}`, { method: 'POST', headers: { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      setPlayOutput(JSON.stringify(data, null, 2));
      loadData(session.access_token);
    } catch (e) { setPlayOutput(`{"error": "${String(e)}"}`) }
    setPlayLoading(false);
  };

  const signOut = async () => { await supabase.auth.signOut(); router.push('/'); };

  const tabStyle = (t: string): React.CSSProperties => ({
    padding: "8px 20px", borderRadius: 4, cursor: "pointer",
    fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 700,
    letterSpacing: "0.05em", border: "1px solid",
    borderColor: tab === t ? "#00d4ff" : "#0d1f35",
    background: tab === t ? "rgba(0,212,255,0.1)" : "transparent",
    color: tab === t ? "#00d4ff" : "#4a6580", transition: "all 0.2s"
  });

  const card: React.CSSProperties = { background: "#080f1a", border: "1px solid #0d1f35", borderRadius: 10, padding: 28 };

  // Build chart data
  const chartDays = usage ? Object.entries(usage.by_day).sort(([a], [b]) => a.localeCompare(b)).slice(-14) : [];
  const maxDay = Math.max(...chartDays.map(([, v]) => v), 1);

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#020408", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: "'Space Mono',monospace", color: "#4a6580", fontSize: 13 }}>Loading...</div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#020408", color: "#e8f4ff", display: "flex" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: "#080f1a", borderRight: "1px solid #0d1f35", padding: "24px 0", display: "flex", flexDirection: "column", position: "fixed", top: 0, bottom: 0, left: 0 }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, padding: "0 20px", marginBottom: 36 }}>
          <div style={{ width: 28, height: 28, borderRadius: 5, background: "linear-gradient(135deg, #00d4ff, #7b2fff)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 700, color: "#000" }}>N</div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: "#e8f4ff", letterSpacing: "0.1em" }}>NEXUS</span>
        </Link>

        {[
          { id: "overview", icon: "◈", label: "Overview" },
          { id: "keys", icon: "⚿", label: "API Keys" },
          { id: "endpoints", icon: "◆", label: "Endpoints" },
          { id: "playground", icon: "▶", label: "Playground" },
        ].map(item => (
          <button key={item.id} onClick={() => setTab(item.id as typeof tab)} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "12px 20px",
            background: tab === item.id ? "rgba(0,212,255,0.08)" : "transparent",
            borderLeft: `2px solid ${tab === item.id ? "#00d4ff" : "transparent"}`,
            border: "none", cursor: "pointer", color: tab === item.id ? "#00d4ff" : "#4a6580",
            fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 600,
            letterSpacing: "0.05em", width: "100%", textAlign: "left", transition: "all 0.2s"
          }}>{item.icon} {item.label}</button>
        ))}

        <div style={{ marginTop: "auto", padding: "20px" }}>
          <div style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", borderRadius: 8, padding: 14, marginBottom: 16 }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", marginBottom: 4 }}>PLAN</div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, color: "#00d4ff", fontWeight: 700, textTransform: "uppercase" }}>{usage?.org?.plan || "builder"}</div>
          </div>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", marginBottom: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email}</div>
          <button onClick={signOut} style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", background: "none", border: "none", cursor: "pointer", padding: 0 }}>Sign out →</button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 220, flex: 1, padding: 40 }}>
        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Dashboard</h1>
            <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580", marginBottom: 32 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>

            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
              {[
                { label: "TOTAL API CALLS", value: (usage?.total_calls || 0).toLocaleString(), color: "#00d4ff", icon: "⚡" },
                { label: "TOKENS USED", value: (usage?.total_tokens || 0).toLocaleString(), color: "#7b2fff", icon: "🧠" },
                { label: "TOTAL COST", value: `$${usage?.total_cost_usd || "0.0000"}`, color: "#00ff88", icon: "💰" },
                { label: "ACTIVE KEYS", value: keys.filter(k => k.is_active).length.toString(), color: "#febc2e", icon: "🔑" },
              ].map((s, i) => (
                <div key={i} style={card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", letterSpacing: "0.1em" }}>{s.label}</span>
                    <span style={{ fontSize: 18 }}>{s.icon}</span>
                  </div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580", marginTop: 4 }}>last 30 days</div>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div style={{ ...card, marginBottom: 24 }}>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.15em", marginBottom: 24 }}>API CALLS — LAST 14 DAYS</div>
              {chartDays.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0", fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>
                  No calls yet — try the Playground to make your first call!
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
                  {chartDays.map(([day, count]) => (
                    <div key={day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                      <div style={{ fontSize: 10, fontFamily: "'Space Mono',monospace", color: "#4a6580" }}>{count}</div>
                      <div style={{
                        width: "100%", borderRadius: "3px 3px 0 0",
                        height: `${Math.max((count / maxDay) * 80, 4)}px`,
                        background: "linear-gradient(180deg, #00d4ff, #7b2fff)",
                        transition: "height 0.5s ease"
                      }} />
                      <div style={{ fontSize: 9, fontFamily: "'Space Mono',monospace", color: "#4a6580", transform: "rotate(-45deg)", whiteSpace: "nowrap" }}>
                        {day.substring(5)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Endpoint breakdown + recent */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16 }}>
              <div style={card}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.15em", marginBottom: 20 }}>BY ENDPOINT</div>
                {Object.entries(usage?.by_endpoint || {}).length === 0 ? (
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>No calls yet</div>
                ) : Object.entries(usage?.by_endpoint || {}).map(([ep, count]) => (
                  <div key={ep} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: ENDPOINT_COLORS[ep] || "#4a6580" }} />
                      <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#e8f4ff" }}>{ep}</span>
                    </div>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: ENDPOINT_COLORS[ep] || "#4a6580" }}>{count}</span>
                  </div>
                ))}
              </div>

              <div style={card}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.15em", marginBottom: 20 }}>RECENT CALLS</div>
                {(usage?.recent || []).length === 0 ? (
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>No recent calls — try the Playground!</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {(usage?.recent || []).slice(0, 8).map((log, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", background: "#020408", borderRadius: 6 }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: log.status === "success" ? "#00ff88" : "#ff2d6e", flexShrink: 0 }} />
                        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: ENDPOINT_COLORS[log.endpoint] || "#4a6580", width: 80 }}>{log.endpoint}</span>
                        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", flex: 1 }}>{log.latency_ms}ms · {log.tokens_used} tokens</span>
                        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580" }}>{new Date(log.created_at).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* API KEYS TAB */}
        {tab === "keys" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, marginBottom: 32 }}>API Keys</h1>
            
            {newKey && (
              <div style={{ background: "rgba(0,255,136,0.08)", border: "1px solid rgba(0,255,136,0.3)", borderRadius: 10, padding: 24, marginBottom: 24 }}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#00ff88", letterSpacing: "0.1em", marginBottom: 8 }}>✓ KEY CREATED — SAVE THIS NOW, IT WON&apos;T BE SHOWN AGAIN</div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, color: "#e8f4ff", wordBreak: "break-all", cursor: "pointer" }} onClick={() => { navigator.clipboard.writeText(newKey) }}>{newKey}</div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", marginTop: 8 }}>Click to copy</div>
              </div>
            )}

            <div style={{ ...card, marginBottom: 24 }}>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", marginBottom: 16 }}>CREATE NEW KEY</div>
              <div style={{ display: "flex", gap: 12 }}>
                <input value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="Key name (e.g. Production)" style={{ flex: 1, padding: "12px 16px", borderRadius: 6, background: "#020408", border: "1px solid #0d1f35", color: "#e8f4ff", fontFamily: "'Space Mono',monospace", fontSize: 13, outline: "none" }} />
                <button onClick={createKey} disabled={creating} style={{ padding: "12px 28px", borderRadius: 6, background: "#00d4ff", color: "#000", fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 700, border: "none", cursor: "pointer" }}>
                  {creating ? "CREATING..." : "+ CREATE KEY"}
                </button>
              </div>
            </div>

            <div style={card}>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", marginBottom: 20 }}>YOUR KEYS</div>
              {keys.length === 0 ? (
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>No keys yet. Create one above.</div>
              ) : keys.map((k, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", background: "#020408", borderRadius: 8, marginBottom: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: k.is_active ? "#00ff88" : "#4a6580" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, color: "#e8f4ff", marginBottom: 2 }}>{k.name}</div>
                    <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580" }}>{k.key_prefix}... · Created {new Date(k.created_at).toLocaleDateString()}</div>
                  </div>
                  <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, padding: "3px 10px", borderRadius: 2, background: k.is_active ? "rgba(0,255,136,0.1)" : "rgba(74,101,128,0.2)", color: k.is_active ? "#00ff88" : "#4a6580", border: `1px solid ${k.is_active ? "rgba(0,255,136,0.2)" : "rgba(74,101,128,0.2)"}` }}>
                    {k.is_active ? "ACTIVE" : "REVOKED"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ENDPOINTS TAB */}
        {tab === "endpoints" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, marginBottom: 8 }}>API Endpoints</h1>
            <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580", marginBottom: 32 }}>9 AI primitives. One API key. Infinite scale.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {ALL_ENDPOINTS.map((ep, i) => (
                <div key={i} style={{ ...card, cursor: "pointer", transition: "all 0.2s" }}
                  onClick={() => { setTab("playground"); setPlayEndpoint(ep.name); }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = ENDPOINT_COLORS[ep.name] || "#0d1f35"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "#0d1f35"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: ENDPOINT_COLORS[ep.name], marginTop: 4 }} />
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, padding: "2px 8px", borderRadius: 2, background: "rgba(0,212,255,0.1)", color: "#00d4ff", border: "1px solid rgba(0,212,255,0.2)" }}>POST</span>
                  </div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 14, color: ENDPOINT_COLORS[ep.name], fontWeight: 700, marginBottom: 6 }}>{ep.path}</div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 700, color: "#e8f4ff", marginBottom: 8 }}>{ep.name.toUpperCase()}</div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", lineHeight: 1.6 }}>{ep.desc}</div>
                  <div style={{ marginTop: 16, fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580" }}>
                    {usage?.by_endpoint?.[ep.name] ? `${usage.by_endpoint[ep.name]} calls` : "No calls yet"} · <span style={{ color: ENDPOINT_COLORS[ep.name] }}>Try it →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PLAYGROUND TAB */}
        {tab === "playground" && (
          <div>
            <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, marginBottom: 8 }}>API Playground</h1>
            <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580", marginBottom: 32 }}>Test every endpoint live with your API key.</p>
            
            <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
              {ALL_ENDPOINTS.map(ep => (
                <button key={ep.name} onClick={() => {
                  setPlayEndpoint(ep.name);
                  const examples: Record<string, string> = {
                    reason: '{\n  "query": "Analyze the top 3 risks for AI startups in 2025",\n  "output": "structured"\n}',
                    remember: '{\n  "action": "store",\n  "entity_id": "user_001",\n  "namespace": "crm",\n  "data": { "name": "Alice", "intent": "enterprise_upgrade", "sentiment": "positive" }\n}',
                    act: '{\n  "intent": "schedule_followup_call",\n  "params": { "customer": "Acme Corp", "priority": "high" },\n  "tools": ["schedule_event", "create_task"]\n}',
                    classify: '{\n  "text": "The product crashes every time I try to export a PDF. Very frustrated.",\n  "labels": ["bug_report", "feature_request", "billing", "general_feedback"]\n}',
                    summarize: '{\n  "text": "Artificial intelligence is rapidly transforming every industry. From healthcare diagnostics to autonomous vehicles, AI systems are making decisions that were once exclusively human. The economic impact is projected to add $15.7 trillion to global GDP by 2030.",\n  "style": "executive",\n  "length": "short"\n}',
                    extract: '{\n  "text": "Please reach out to John Smith at john@acme.com or call +1-555-0123. He is the CTO at Acme Corp, based in San Francisco.",\n  "schema": { "name": "string", "email": "string", "phone": "string", "title": "string", "company": "string", "city": "string" }\n}',
                    generate: '{\n  "prompt": "Write a cold email subject line for an AI infrastructure platform targeting CTOs",\n  "type": "email_subject",\n  "tone": "professional"\n}',
                    chat: '{\n  "messages": [\n    { "role": "user", "content": "What makes a great AI infrastructure platform?" }\n  ],\n  "system": "You are a technical advisor for enterprise software companies."\n}',
                    score: '{\n  "text": "Our AI platform reduces operational costs by 40% through intelligent automation of repetitive tasks.",\n  "criteria": ["clarity", "specificity", "credibility", "persuasiveness"]\n}'
                  };
                  setPlayInput(examples[ep.name] || '{}');
                  setPlayOutput("");
                }} style={{
                  padding: "7px 16px", borderRadius: 4, cursor: "pointer",
                  fontFamily: "'Space Mono',monospace", fontSize: 11, fontWeight: 700,
                  border: "1px solid", transition: "all 0.2s",
                  borderColor: playEndpoint === ep.name ? ENDPOINT_COLORS[ep.name] : "#0d1f35",
                  background: playEndpoint === ep.name ? `${ENDPOINT_COLORS[ep.name]}18` : "transparent",
                  color: playEndpoint === ep.name ? ENDPOINT_COLORS[ep.name] : "#4a6580"
                }}>{ep.name}</button>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", marginBottom: 8, display: "flex", justifyContent: "space-between" }}>
                  <span>REQUEST BODY</span>
                  <span style={{ color: ENDPOINT_COLORS[playEndpoint] }}>POST /api/v1/{playEndpoint}</span>
                </div>
                <textarea value={playInput} onChange={e => setPlayInput(e.target.value)} style={{
                  width: "100%", height: 360, padding: 20, borderRadius: 8,
                  background: "#030810", border: "1px solid #0d1f35",
                  color: "#e8f4ff", fontFamily: "'Space Mono',monospace", fontSize: 12,
                  lineHeight: 1.8, resize: "vertical", outline: "none"
                }} />
                <button onClick={runPlayground} disabled={playLoading} style={{
                  marginTop: 12, width: "100%", padding: "14px", borderRadius: 6,
                  background: playLoading ? "#0d1f35" : ENDPOINT_COLORS[playEndpoint],
                  color: playLoading ? "#4a6580" : "#000", border: "none", cursor: playLoading ? "not-allowed" : "pointer",
                  fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 700,
                  letterSpacing: "0.1em", transition: "all 0.2s"
                }}>{playLoading ? "RUNNING..." : `▶ RUN ${playEndpoint.toUpperCase()}`}</button>
              </div>
              <div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", marginBottom: 8 }}>RESPONSE</div>
                <div style={{
                  height: 360, padding: 20, borderRadius: 8,
                  background: "#030810", border: `1px solid ${playOutput && !playOutput.includes('"error"') ? "rgba(0,255,136,0.2)" : "#0d1f35"}`,
                  fontFamily: "'Space Mono',monospace", fontSize: 12, lineHeight: 1.8,
                  color: playOutput ? "#e8f4ff" : "#4a6580", overflow: "auto",
                  whiteSpace: "pre-wrap", wordBreak: "break-word"
                }}>
                  {playLoading ? (
                    <div style={{ color: "#4a6580" }}>Running {playEndpoint}...</div>
                  ) : playOutput || "// Response will appear here\n// Select an endpoint and click RUN"}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
