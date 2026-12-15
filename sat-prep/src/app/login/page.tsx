"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const normalizedEmail = email.replace(/\\s+/g, "").trim().toLowerCase();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail)) { setError("Введите корректный email, например name@gmail.com."); setBusy(false); return; }
    try {
      const response = await fetch("/api/auth/request-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: normalizedEmail }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось отправить код.");
      setStep("code");
    } catch (err) { setError(err instanceof Error ? err.message : "Что-то пошло не так."); }
    finally { setBusy(false); }
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim().toLowerCase(), code: code.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Неверный или просроченный код.");
      router.push("/dashboard"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Что-то пошло не так."); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell">
    <section className="auth-visual">
      <div className="brand"><span className="brand-mark">p.</span> prepbase</div>
      <div className="visual-copy"><div className="eyebrow">A better way to prepare</div><h1>Your next<br/>big score<br/>starts here.</h1><p>A calmer, smarter space to prepare for the SAT — one focused session at a time.</p></div>
      <div className="visual-orbit" />
      <div className="visual-note">FOCUS ON PROGRESS. WE’LL HANDLE THE REST.</div>
    </section>
    <section className="auth-panel">
      <div className="auth-card">
        <div className="eyebrow">WELCOME TO PREPBASE</div>
        <h2>{step === "email" ? "Good to see you." : "Check your inbox."}</h2>
        <p>{step === "email" ? "Enter your email and we’ll send you a one-time sign-in code. No password needed." : <>We sent a 6-digit code to <strong>{email}</strong>. Enter it below to continue.</>}</p>
        {step === "email" ? <form onSubmit={submitEmail}>
          <label className="field-label" htmlFor="email">Email address</label>
          <input className="text-input" id="email" type="text" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value.replace(/\\s/g, ""))} required />
          <button className="primary-btn" disabled={busy}>{busy ? "Sending code…" : "Continue with email →"}</button>
        </form> : <form onSubmit={submitCode}>
          <label className="field-label" htmlFor="code">6-digit verification code</label>
          <input className="text-input code-input" id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} required />
          <button className="primary-btn" disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Verify & sign in →"}</button>
          <p className="form-hint"><button type="button" className="text-link" onClick={()=>{setStep("email");setCode("");setError("");}}>← Use a different email</button></p>
        </form>}
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-hint">By continuing, you agree to use Prepbase responsibly. Your account must already be invited by your school or administrator.</div>
      </div>
    </section>
  </main>;
}
