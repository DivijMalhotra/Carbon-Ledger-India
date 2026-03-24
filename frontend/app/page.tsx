"use client";
import Link from "next/link";
import { Leaf, Zap, TrendingUp, Shield } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 bg-grid-green bg-grid opacity-40 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-carbon-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-slate-800/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-acid flex items-center justify-center">
            <Leaf className="w-4 h-4 text-slate-950" />
          </div>
          <span className="font-display font-bold text-xl text-white">Carbon Ledger India</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="btn-ghost text-sm">Sign In</Link>
          <Link href="/auth/register" className="btn-primary text-sm py-2.5 px-5">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-8 pt-28 pb-20 text-center">
        <div className="badge-green mb-6 mx-auto w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-carbon-400 animate-pulse" />
          Decentralized Carbon Trading
        </div>
        <h1 className="font-display font-extrabold text-6xl md:text-7xl text-white leading-[1.05] tracking-tight mb-6">
          Turn your energy savings<br />
          <span className="text-acid glow-text">into real value.</span>
        </h1>
        <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Upload utility bills, let AI measure your carbon footprint, earn Carbon Tokens for every kWh saved, and trade them on our peer-to-peer marketplace.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/auth/register" className="btn-primary text-base px-8 py-4">
            Start Tracking Free
          </Link>
          <Link href="/auth/login" className="btn-outline text-base px-8 py-4">
            Sign In →
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-8 pb-28">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Zap, title: "AI Analysis", desc: "OCR extracts kWh from your bills automatically." },
            { icon: Leaf, title: "Carbon Score", desc: "Know exactly how green your household is." },
            { icon: Shield, title: "Token Minting", desc: "Save energy → earn Carbon Tokens (CT)." },
            { icon: TrendingUp, title: "Marketplace", desc: "P2P trading with on-chain settlement." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card hover:border-carbon-500/40 transition-colors group">
              <div className="w-10 h-10 rounded-lg bg-carbon-500/10 border border-carbon-500/20 flex items-center justify-center mb-4 group-hover:bg-carbon-500/20 transition-colors">
                <Icon className="w-5 h-5 text-carbon-400" />
              </div>
              <h3 className="font-display font-semibold text-white mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
