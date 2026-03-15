"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); }
    else router.push("/dashboard");
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 6,
    background: "#080f1a", border: "1px solid #0d1f35",
    color: "#e8f4ff", fontSize: 14, fontFamily: "'Space Mono', monospace",
    outline: "none", transition: "border-color 0.2s"
  };

  return (
    <div style={{ minHeight: "100vh", background: "#020408", display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      backgroundImage: "linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)",
      backgroundSize: "60px 60px" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
            <div style={{ width: 36, height: 36, borderRadius: 6, background: "linear-gradient(135deg, #00d4ff, #7b2fff)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Mono',monospace", fontSize: 16, fontWeight: 700, color: "#000" }}>N</div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: "#e8f4ff", letterSpacing: "0.1em" }}>NEXUS</span>
          </Link>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: "#e8f4ff", marginBottom: 8 }}>Welcome back</h1>
          <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>Sign in to your developer account</p>
        </div>
        <div style={{ background: "#080f1a", border: "1px solid #0d1f35", borderRadius: 12, padding: 40 }}>
          {error && <div style={{ background: "rgba(255,45,110,0.1)", border: "1px solid rgba(255,45,110,0.3)", borderRadius: 6, padding: "10px 16px", marginBottom: 24, color: "#ff2d6e", fontFamily: "'Space Mono',monospace", fontSize: 12 }}>{error}</div>}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", display: "block", marginBottom: 8 }}>EMAIL</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={inp}
                onFocus={e => e.target.style.borderColor = "#00d4ff"} onBlur={e => e.target.style.borderColor = "#0d1f35"} />
            </div>
            <div>
              <label style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", display: "block", marginBottom: 8 }}>PASSWORD</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={inp}
                onFocus={e => e.target.style.borderColor = "#00d4ff"} onBlur={e => e.target.style.borderColor = "#0d1f35"} />
            </div>
            <button type="submit" disabled={loading} style={{
              padding: "14px", borderRadius: 6, border: "none", cursor: loading ? "not-allowed" : "pointer",
              background: loading ? "#0d1f35" : "#00d4ff", color: loading ? "#4a6580" : "#000",
              fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 700, letterSpacing: "0.1em",
              transition: "all 0.2s", boxShadow: loading ? "none" : "0 0 30px rgba(0,212,255,0.3)"
            }}>{loading ? "SIGNING IN..." : "SIGN IN →"}</button>
          </form>
          <div style={{ textAlign: "center", marginTop: 24 }}>
            <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>
              No account?{" "}
              <Link href="/auth/signup" style={{ color: "#00d4ff", textDecoration: "none" }}>Create one free →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
