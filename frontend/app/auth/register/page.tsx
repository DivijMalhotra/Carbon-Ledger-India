"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf, AlertCircle, CheckCircle } from "lucide-react";
import { authAPI } from "@/lib/api";
import Spinner from "@/components/Spinner";
import Cookies from "js-cookie";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await authAPI.register({ email: form.email, username: form.username, password: form.password });
      // Auto-login
      const loginRes = await authAPI.login({ email: form.email, password: form.password });
      Cookies.set("cc_token", loginRes.data.access_token, { expires: 1 });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const requirements = [
    { label: "At least 6 characters", ok: form.password.length >= 6 },
    { label: "Passwords match", ok: form.password === form.confirm && form.confirm.length > 0 },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 bg-grid-green bg-grid opacity-30 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-carbon-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-acid flex items-center justify-center">
            <Leaf className="w-5 h-5 text-slate-950" />
          </div>
          <span className="font-display font-bold text-2xl text-white">Carbon Ledger India</span>
        </div>

        <div className="card">
          <h1 className="font-display font-bold text-2xl text-white mb-1">Create account</h1>
          <p className="text-slate-400 text-sm mb-6">Start tracking and trading your carbon credits</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set("email")} required />
            </div>
            <div>
              <label className="label">Username</label>
              <input type="text" className="input" placeholder="eco_hero_42" value={form.username} onChange={set("username")} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" placeholder="••••••••" value={form.password} onChange={set("password")} required />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input type="password" className="input" placeholder="••••••••" value={form.confirm} onChange={set("confirm")} required />
            </div>

            {form.password && (
              <div className="space-y-1">
                {requirements.map(({ label, ok }) => (
                  <div key={label} className="flex items-center gap-2 text-xs">
                    <CheckCircle className={`w-3.5 h-3.5 ${ok ? "text-carbon-400" : "text-slate-600"}`} />
                    <span className={ok ? "text-carbon-400" : "text-slate-500"}>{label}</span>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <><Spinner size="sm" /> Creating account…</> : "Create Account"}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-800 text-center">
            <p className="text-slate-500 text-sm">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-carbon-400 hover:text-carbon-300 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
