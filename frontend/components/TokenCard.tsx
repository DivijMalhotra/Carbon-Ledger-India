"use client";
import { Coins, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import clsx from "clsx";

interface TokenCardProps {
  balance: number;
  totalEarned: number;
  className?: string;
}

export default function TokenCard({ balance, totalEarned, className }: TokenCardProps) {
  return (
    <div className={clsx("card relative overflow-hidden", className)}>
      {/* decorative glow */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-acid/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-medium mb-1">Token Balance</p>
          <p className="font-display font-extrabold text-4xl text-acid glow-text">
            {balance.toFixed(4)}
          </p>
          <p className="text-sm text-slate-400 mt-1">Carbon Tokens (CT)</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-acid/10 border border-acid/20 flex items-center justify-center">
          <Coins className="w-6 h-6 text-acid" />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-carbon-400 text-sm">
          <TrendingUp className="w-4 h-4" />
          <span>Total Earned: <strong className="text-carbon-300">{totalEarned.toFixed(4)} CT</strong></span>
        </div>
        <span className="badge-green text-xs">Live</span>
      </div>
    </div>
  );
}

interface TxRowProps {
  amount: number;
  tx_type: string;
  description: string;
  created_at: string;
  tx_hash: string;
}

export function TxRow({ amount, tx_type, description, created_at, tx_hash }: TxRowProps) {
  const positive = amount > 0;
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-800/60 last:border-0 group">
      <div className="flex items-center gap-3">
        <div className={clsx(
          "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
          positive ? "bg-carbon-500/10" : "bg-red-500/10"
        )}>
          {positive
            ? <TrendingUp className="w-4 h-4 text-carbon-400" />
            : <TrendingDown className="w-4 h-4 text-red-400" />}
        </div>
        <div>
          <p className="text-sm text-slate-200 font-medium truncate max-w-[200px]">{description}</p>
          <p className="text-xs text-slate-500 font-mono">{tx_hash.slice(0, 18)}…</p>
        </div>
      </div>
      <div className="text-right">
        <p className={clsx("font-display font-semibold text-sm", positive ? "text-carbon-400" : "text-red-400")}>
          {positive ? "+" : ""}{amount.toFixed(4)} CT
        </p>
        <p className="text-xs text-slate-500">
          {new Date(created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
        </p>
      </div>
    </div>
  );
}
