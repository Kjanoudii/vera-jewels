"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AccountForm() {
  const router = useRouter();
  const [tab, setTab] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [login, setLogin] = useState({ email: "", password: "" });
  const [register, setRegister] = useState({ name: "", email: "", password: "", confirm: "" });

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(login),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) { setError(data.error); return; }

    if (data.user.role === "employee") {
      router.push("/admin/orders");
    } else {
      router.push("/me");
    }
    router.refresh();
  }

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (register.password !== register.confirm) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: register.name, email: register.email, password: register.password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) { setError(data.error); return; }

    if (data.needsVerification) {
      router.push("/me?check-email=1");
    } else {
      router.push("/me");
    }
    router.refresh();
  }

  const inputClass = "w-full border border-border-soft px-4 py-3 text-sm font-light text-primary outline-none focus:border-topbar transition-colors bg-white";
  const labelClass = "block text-[10px] tracking-[0.2em] uppercase text-text-muted mb-1.5";

  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <p className="text-[10px] tracking-[0.4em] uppercase text-cream mb-2">My Account</p>
        <h1 className="font-serif text-4xl font-thin text-primary">
          {tab === "login" ? "Sign In" : "Create Account"}
        </h1>
      </div>

      <div className="flex border border-border-soft mb-8">
        <button
          onClick={() => { setTab("login"); setError(""); }}
          className={`flex-1 py-2.5 text-xs tracking-[0.2em] uppercase transition-colors ${tab === "login" ? "bg-topbar text-white" : "text-text-muted hover:text-primary"}`}
        >
          Sign In
        </button>
        <button
          onClick={() => { setTab("register"); setError(""); }}
          className={`flex-1 py-2.5 text-xs tracking-[0.2em] uppercase transition-colors ${tab === "register" ? "bg-topbar text-white" : "text-text-muted hover:text-primary"}`}
        >
          Register
        </button>
      </div>

      {error && <p className="text-red-500 text-sm bg-red-50 px-4 py-3 mb-5">{error}</p>}

      {tab === "login" ? (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" required value={login.email} onChange={(e) => setLogin(p => ({ ...p, email: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input type="password" required value={login.password} onChange={(e) => setLogin(p => ({ ...p, password: e.target.value }))} className={inputClass} />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-topbar text-white text-xs tracking-[0.25em] uppercase py-3.5 hover:opacity-90 transition-opacity disabled:opacity-50 mt-2">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className={labelClass}>Full Name</label>
            <input type="text" required value={register.name} onChange={(e) => setRegister(p => ({ ...p, name: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" required value={register.email} onChange={(e) => setRegister(p => ({ ...p, email: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input type="password" required value={register.password} onChange={(e) => setRegister(p => ({ ...p, password: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Confirm Password</label>
            <input type="password" required value={register.confirm} onChange={(e) => setRegister(p => ({ ...p, confirm: e.target.value }))} className={inputClass} />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-topbar text-white text-xs tracking-[0.25em] uppercase py-3.5 hover:opacity-90 transition-opacity disabled:opacity-50 mt-2">
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
      )}
    </div>
  );
}
