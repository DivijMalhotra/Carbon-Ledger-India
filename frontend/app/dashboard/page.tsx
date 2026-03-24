"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/lib/auth-context";
import { carbonAPI, uploadAPI } from "@/lib/api";
import TokenCard from "@/components/TokenCard";
import Spinner from "@/components/Spinner";
import { Leaf, Zap, FileText, TrendingUp, Award } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import clsx from "clsx";

interface Summary {
  total_uploads: number;
  total_kwh_consumed: number;
  total_carbon_kg: number;
  total_tokens_earned: number;
  average_monthly_kwh: number;
  carbon_score: number;
}

interface Upload {
  id: number;
  bill_month: string;
  units_consumed: number;
  carbon_kg: number;
  tokens_earned: number;
  analysis_status: string;
  uploaded_at: string;
  provider: string;
}

const GRADE_COLOR: Record<string, string> = {
  "A+": "text-acid",
  A: "text-carbon-400",
  B: "text-yellow-400",
  C: "text-orange-400",
  D: "text-red-400",
};

function gradeFromScore(score: number) {
  if (score >= 90) return "A+";
  if (score >= 75) return "A";
  if (score >= 55) return "B";
  if (score >= 35) return "C";
  return "D";
}

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    Promise.all([
      carbonAPI.summary().then((r) => setSummary(r.data)),
      uploadAPI.history().then((r) => setUploads(r.data)),
    ]).finally(() => setLoadingData(false));
    refreshUser();
  }, []);

  const chartData = [...uploads]
    .sort((a, b) => new Date(a.uploaded_at).getTime() - new Date(b.uploaded_at).getTime())
    .slice(-6)
    .map((u) => ({
      month: u.bill_month || new Date(u.uploaded_at).toLocaleDateString("en-IN", { month: "short" }),
      kwh: u.units_consumed,
      co2: parseFloat(u.carbon_kg.toFixed(2)),
      tokens: u.tokens_earned,
    }));

  const grade = summary ? gradeFromScore(summary.carbon_score) : "—";

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display font-bold text-3xl text-white mb-1">
              Welcome back, <span className="text-acid">{user?.username}</span>
            </h1>
            <p className="text-slate-400">Here&apos;s your carbon impact at a glance.</p>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2">
            <span className="text-xs text-slate-500 uppercase tracking-wider">Carbon Grade</span>
            <span className={clsx("font-display font-extrabold text-2xl", GRADE_COLOR[grade] || "text-slate-400")}>{grade}</span>
          </div>
        </div>

        {loadingData ? (
          <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Carbon Score", value: summary?.carbon_score ?? 0, unit: "/ 100", icon: Award, color: "text-acid" },
                { label: "Total CO₂", value: summary?.total_carbon_kg?.toFixed(1) ?? "0", unit: "kg", icon: Leaf, color: "text-orange-400" },
                { label: "Avg Monthly", value: summary?.average_monthly_kwh?.toFixed(0) ?? "0", unit: "kWh", icon: Zap, color: "text-yellow-400" },
                { label: "Uploads", value: summary?.total_uploads ?? 0, unit: "bills", icon: FileText, color: "text-blue-400" },
              ].map(({ label, value, unit, icon: Icon, color }) => (
                <div key={label} className="stat-card">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
                    <Icon className={clsx("w-4 h-4", color)} />
                  </div>
                  <p className={clsx("font-display font-bold text-2xl", color)}>{value}</p>
                  <p className="text-xs text-slate-500">{unit}</p>
                </div>
              ))}
            </div>

            {/* Token card + chart */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <TokenCard
                balance={user?.token_balance ?? 0}
                totalEarned={user?.tokens_earned_total ?? 0}
                className="lg:col-span-1"
              />

              <div className="card lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-semibold text-white">Energy Usage Trend</h3>
                  <span className="badge-slate text-xs">Last 6 months</span>
                </div>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="kwhGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, color: "#e2e8f0" }}
                        labelStyle={{ color: "#94a3b8" }}
                      />
                      <Area type="monotone" dataKey="kwh" stroke="#22c55e" strokeWidth={2} fill="url(#kwhGrad)" name="kWh" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[200px] flex items-center justify-center text-slate-500 text-sm">
                    Upload bills to see your trend
                  </div>
                )}
              </div>
            </div>

            {/* Recent uploads */}
            <div className="card">
              <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" /> Recent Uploads
              </h3>
              {uploads.length === 0 ? (
                <p className="text-slate-500 text-sm py-6 text-center">No bills uploaded yet. Go to the Upload page to start.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-800">
                        <th className="pb-3 pr-4">Month</th>
                        <th className="pb-3 pr-4">Provider</th>
                        <th className="pb-3 pr-4">kWh</th>
                        <th className="pb-3 pr-4">CO₂ (kg)</th>
                        <th className="pb-3 pr-4">Tokens Earned</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {uploads.slice(0, 8).map((u) => (
                        <tr key={u.id} className="border-b border-slate-800/40 last:border-0 hover:bg-slate-800/20 transition-colors">
                          <td className="py-3 pr-4 font-medium text-slate-200">{u.bill_month || "—"}</td>
                          <td className="py-3 pr-4 text-slate-400">{u.provider || "—"}</td>
                          <td className="py-3 pr-4 text-slate-300">{u.units_consumed}</td>
                          <td className="py-3 pr-4 text-orange-400">{u.carbon_kg.toFixed(2)}</td>
                          <td className="py-3 pr-4 text-acid font-medium">{u.tokens_earned > 0 ? `+${u.tokens_earned.toFixed(4)}` : "—"}</td>
                          <td className="py-3">
                            <span className={u.analysis_status === "completed" ? "badge-green" : "badge-slate"}>
                              {u.analysis_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
