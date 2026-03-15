"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { company_name: company } } });
    if (error) { setError(error.message); setLoading(false); return; }
    if (data.user) {
      // Create org automatically
      await fetch('/api/v1/keys', { method: 'POST', headers: { 'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Default Key' }) });
      setSuccess(true);
      setTimeout(() => router.push('/dashboard'), 2000);
    }
    setLoading(false);
  };

  const inp: React.CSSProperties = { width: "100%", padding: "12px 16px", borderRadius: 6, background: "#080f1a", border: "1px solid #0d1f35", color: "#e8f4ff", fontSize: 14, fontFamily: "'Space Mono', monospace", outline: "none", transition: "border-color 0.2s" };

  if (success) return (
    <div style={{ minHeight: "100vh", background: "#020408", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <h2 style={{ fontFamily: "'Syne',sans-serif", color: "#e8f4ff", fontSize: 24, marginBottom: 8 }}>You&apos;re in.</h2>
        <p style={{ fontFamily: "'Space Mono',monospace", color: "#4a6580", fontSize: 12 }}>Redirecting to dashboard...</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#020408", display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      backgroundImage: "linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)", backgroundSize: "60px 60px" }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
            <div style={{ width: 36, height: 36, borderRadius: 6, background: "linear-gradient(135deg, #00d4ff, #7b2fff)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Mono',monospace", fontSize: 16, fontWeight: 700, color: "#000" }}>N</div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: "#e8f4ff", letterSpacing: "0.1em" }}>NEXUS</span>
          </Link>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, color: "#e8f4ff", marginBottom: 8 }}>Start building free</h1>
          <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 12, color: "#4a6580" }}>100K API calls/month. No credit card.</p>
        </div>
        <div style={{ background: "#080f1a", border: "1px solid #0d1f35", borderRadius: 12, padding: 40 }}>
          {error && <div style={{ background: "rgba(255,45,110,0.1)", border: "1px solid rgba(255,45,110,0.3)", borderRadius: 6, padding: "10px 16px", marginBottom: 24, color: "#ff2d6e", fontFamily: "'Space Mono',monospace", fontSize: 12 }}>{error}</div>}
          <form onSubmit={handleSignup} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {[
              { label: "COMPANY / PROJECT NAME", val: company, set: setCompany, type: "text", ph: "Acme Corp" },
              { label: "WORK EMAIL", val: email, set: setEmail, type: "email", ph: "you@company.com" },
              { label: "PASSWORD", val: password, set: setPassword, type: "password", ph: "8+ characters" },
            ].map(({ label, val, set, type, ph }) => (
              <div key={label}>
                <label style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", letterSpacing: "0.1em", display: "block", marginBottom: 8 }}>{label}</label>
                <input type={type} value={val} onChange={e => set(e.target.value)} required placeholder={ph}
                  style={{ ...inp, "::placeholder": { color: "#2a3a4a" } } as React.CSSProperties}
                  onFocus={e => e.target.style.borderColor = "#00d4ff"} onBlur={e => e.target.style.borderColor = "#0d1f35"} />
              </div>
            ))}
            <button type="submit" disabled={loading} style={{
              padding: "14px", borderRadius: 6, border: "none", cursor: loading ? "not-allowed" : "pointer",
              background: loading ? "#0d1f35" : "#00d4ff", color: loading ? "#4a6580" : "#000",
              fontFamily: "'Space Mono',monospace", fontSize: 12, fontWeight: 700, letterSpacing: "0.1em",
              transition: "all 0.2s", boxShadow: loading ? "none" : "0 0 30px rgba(0,212,255,0.3)"
            }}>{loading ? "CREATING ACCOUNT..." : "CREATE FREE ACCOUNT →"}</button>
          </form>
          <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 11, color: "#4a6580", textAlign: "center", marginTop: 20 }}>
            Already have an account?{" "}
            <Link href="/auth/login" style={{ color: "#00d4ff", textDecoration: "none" }}>Sign in →</Link>
          </p>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 32 }}>
          {["SOC 2 Type II", "GDPR Ready", "99.9% Uptime"].map(b => (
            <span key={b} style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, color: "#4a6580" }}>✓ {b}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
