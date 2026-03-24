"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import TokenCard, { TxRow } from "@/components/TokenCard";
import { tokenAPI } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import Spinner from "@/components/Spinner";
import { Wallet, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

interface Tx {
  id: number;
  amount: number;
  tx_type: string;
  description: string;
  created_at: string;
  tx_hash: string;
}

export default function WalletPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<{ balance: number; total_earned: number; transactions: Tx[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tokenAPI.wallet().then((r) => setWallet(r.data)).finally(() => setLoading(false));
  }, []);

  // Group earnings by month for chart
  const monthlyEarnings: Record<string, number> = {};
  wallet?.transactions
    .filter((t) => t.amount > 0)
    .forEach((t) => {
      const key = new Date(t.created_at).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      monthlyEarnings[key] = (monthlyEarnings[key] || 0) + t.amount;
    });

  const chartData = Object.entries(monthlyEarnings)
    .slice(-6)
    .map(([month, ct]) => ({ month, ct: parseFloat(ct.toFixed(4)) }));

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-1">Token Wallet</h1>
          <p className="text-slate-400">Track your Carbon Token balance and transactions.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TokenCard
                balance={wallet?.balance ?? 0}
                totalEarned={wallet?.total_earned ?? 0}
              />

              {/* Earnings chart */}
              <div className="card">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-carbon-400" />
                  <h3 className="font-display font-semibold text-white">Monthly Earnings</h3>
                </div>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12 }}
                        labelStyle={{ color: "#94a3b8" }}
                        formatter={(v: number) => [`${v} CT`, "Earned"]}
                      />
                      <Bar dataKey="ct" fill="#b9ff6a" radius={[4, 4, 0, 0]} name="CT Earned" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[160px] flex items-center justify-center text-slate-500 text-sm">
                    No earnings data yet
                  </div>
                )}
              </div>
            </div>

            {/* Transaction list */}
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Wallet className="w-4 h-4 text-slate-400" />
                <h3 className="font-display font-semibold text-white">Transaction History</h3>
                <span className="badge-slate text-xs ml-auto">{wallet?.transactions.length ?? 0} txns</span>
              </div>

              {!wallet?.transactions.length ? (
                <div className="text-center py-10 text-slate-500">
                  <Wallet className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No transactions yet. Upload a bill to start earning!</p>
                </div>
              ) : (
                <div>
                  {wallet.transactions.map((tx) => (
                    <TxRow key={tx.id} {...tx} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
