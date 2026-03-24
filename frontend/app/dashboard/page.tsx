"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/lib/auth-context";
import { carbonAPI, uploadAPI } from "@/lib/api";
import TokenCard from "@/components/TokenCard";
import Spinner from "@/components/Spinner";
import { Leaf, Zap, FileText, TrendingUp, Award, Cloud, FilePlus } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import clsx from "clsx";
import Link from "next/link";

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
  const recentUploads = uploads.slice(0, 8);

  return (
    <AppLayout>
      <div className="space-y-6 max-w-[1400px]">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display font-medium text-[32px] text-white tracking-tight">
            Environmental Command <span className="font-bold text-acid">Center</span>
          </h1>
        </div>

        {loadingData ? (
          <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <>
            {/* Stat cards row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div className="card relative overflow-hidden group">
                 <div className="flex justify-between items-start mb-4">
                   <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">CARBON SCORE</p>
                   <Leaf className="w-4 h-4 text-emerald-500" />
                 </div>
                 <div className="flex items-baseline gap-1">
                   <span className="font-display font-bold text-5xl text-acid">{summary?.carbon_score ?? 0}</span>
                   <span className="text-slate-500 text-lg">/100</span>
                 </div>
                 <p className="mt-4 text-sm text-slate-400 font-medium">Top 1% of contributors in India</p>
                 <div className="absolute left-0 bottom-0 top-0 w-1 bg-acid/80 rounded-l-2xl"></div>
              </div>

              <div className="card relative overflow-hidden">
                 <div className="flex justify-between items-start mb-4">
                   <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">CARBON GRADE</p>
                   <Award className="w-5 h-5 text-blue-400/80" />
                 </div>
                 <div className="flex items-baseline gap-1">
                   <span className="font-display font-bold text-5xl text-blue-400">{grade}</span>
                 </div>
                 <p className="mt-4 text-sm text-slate-400 font-medium">Exceeding efficiency targets</p>
              </div>

              <div className="card relative overflow-hidden">
                 <div className="flex justify-between items-start mb-4">
                   <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">TOTAL CO2 EMITTED</p>
                   <Cloud className="w-5 h-5 text-slate-300" />
                 </div>
                 <div className="flex items-baseline gap-1 border-b border-[#1e293b] pb-4">
                   <span className="font-display font-bold text-5xl text-white">{summary?.total_carbon_kg?.toFixed(1) ?? "0.0"}</span>
                   <span className="text-slate-500 text-sm">kg</span>
                 </div>
                 <div className="pt-4 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-acid"></div>
                    <span className="text-xs text-slate-500">Below industry average</span>
                 </div>
              </div>

              <div className="card relative overflow-hidden">
                 <div className="flex justify-between items-start mb-4">
                   <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">AVG MONTHLY</p>
                   <Zap className="w-5 h-5 text-slate-300" />
                 </div>
                 <div className="flex items-baseline gap-1">
                   <span className="font-display font-bold text-5xl text-white">{summary?.average_monthly_kwh?.toFixed(0) ?? "0"}</span>
                   <span className="text-slate-500 text-sm">kWh</span>
                 </div>
                 <p className="mt-4 text-sm text-slate-400 font-medium">{summary?.total_uploads ?? 0} bills uploaded this month</p>
              </div>
            </div>

            {/* Token card + chart row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="card lg:col-span-2 relative">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">Energy Usage Trend</h3>
                    <p className="text-sm text-slate-400">Historical analysis of energy consumption</p>
                  </div>
                  <div className="flex items-center gap-2 bg-[#0b0f19] border border-[#1e293b] rounded-lg p-1">
                     <button className="px-3 py-1 text-xs font-medium text-slate-500 hover:text-white rounded-md">1W</button>
                     <button className="px-3 py-1 text-xs font-medium text-acid border border-acid/30 rounded-md bg-acid/5">1M</button>
                     <button className="px-3 py-1 text-xs font-medium text-slate-500 hover:text-white rounded-md">1Y</button>
                  </div>
                </div>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="kwhGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ccff00" stopOpacity={0.15} />
                          <stop offset="100%" stopColor="#ccff00" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                      <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} dy={10} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} dx={-10} />
                      <Tooltip
                        contentStyle={{ background: "#0b0f19", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }}
                        labelStyle={{ color: "#94a3b8", marginBottom: 4 }}
                        itemStyle={{ color: "#ccff00", fontWeight: "bold" }}
                      />
                      <Area type="monotone" dataKey="kwh" stroke="#ccff00" strokeWidth={2} fill="url(#kwhGrad)" name="kWh" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[260px] flex items-center justify-center border border-dashed border-[#1e293b] rounded-xl text-slate-500 text-sm">
                    Upload your first bill to generate analysis
                  </div>
                )}
              </div>

              <div className="card relative overflow-hidden bg-gradient-to-b from-[#121722] to-[#0b0f19] lg:col-span-1 border border-[#1e293b] flex flex-col justify-between">
                <div>
                   <div className="flex items-center gap-2 mb-6">
                      <div className="w-5 h-5 rounded bg-acid text-[#0b0f19] flex items-center justify-center font-bold text-[10px]">C</div>
                      <span className="text-xs font-bold tracking-widest text-slate-300 uppercase">TOKEN BALANCE</span>
                   </div>
                   <h2 className="font-display font-bold text-4xl text-white tracking-tight mb-1">
                     {user?.token_balance?.toFixed(4) ?? "0.0000"}
                   </h2>
                   <p className="font-display font-bold text-acid text-lg mb-8">CARBON TOKENS (CT)</p>
                   
                   <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm border-b border-[#1e293b] pb-2">
                         <span className="text-slate-400">Market Value</span>
                         <span className="text-white font-medium">₹ {( (user?.token_balance ?? 0) * 84.2 ).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                         <span className="text-slate-400">Yield Status</span>
                         <span className="text-cyan-400 font-medium">+12.4% APR</span>
                      </div>
                   </div>
                </div>
                {/* Decorative background element */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-acid/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
              </div>
            </div>

            {/* Recent uploads */}
            <div className="card p-0 overflow-hidden">
              <div className="p-6 border-b border-[#1e293b] flex justify-between items-center">
                <h3 className="font-display font-bold text-xl text-white">
                  Recent Uploads
                </h3>
                <Link href="/upload" className="text-acid text-sm font-bold hover:underline">View All History</Link>
              </div>
              
              {uploads.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center text-center">
                   <div className="w-16 h-16 rounded-2xl bg-[#1e293b]/50 flex items-center justify-center mb-4">
                     <FilePlus className="w-8 h-8 text-slate-500" />
                   </div>
                   <p className="text-slate-400 mb-6">No recent activity detected. Start by uploading a bill.</p>
                   <Link href="/upload" className="flex items-center gap-2 border border-[#1e293b] text-acid font-bold px-6 py-2.5 rounded-lg hover:bg-slate-800/50 transition-all">
                     <span className="text-lg leading-none">+</span> NEW UPLOAD
                   </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-[#1e293b]">
                        <th className="py-4 pl-6 pr-4">ASSET NAME</th>
                        <th className="py-4 pr-4">CATEGORY</th>
                        <th className="py-4 pr-4">VALUE</th>
                        <th className="py-4 pr-4">DATE</th>
                        <th className="py-4 pr-4">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1e293b]">
                      {recentUploads.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-800/20 transition-colors group">
                          <td className="py-4 pl-6 pr-4 font-medium text-white flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-[#1e293b] flex items-center justify-center">
                               <FileText className="w-4 h-4 text-slate-400" />
                             </div>
                             {u.provider || "Energy Bill"}
                          </td>
                          <td className="py-4 pr-4 text-slate-400">Utility</td>
                          <td className="py-4 pr-4">
                             <div className="flex flex-col">
                               <span className="text-white font-medium">{u.units_consumed} kWh</span>
                               <span className="text-xs text-acid">+{u.tokens_earned.toFixed(2)} CT</span>
                             </div>
                          </td>
                          <td className="py-4 pr-4 text-slate-400 font-medium">{u.bill_month || new Date(u.uploaded_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</td>
                          <td className="py-4 pr-4">
                            <span className={clsx("badge", u.analysis_status === "completed" ? "badge-green" : "badge-slate")}>
                              {u.analysis_status === "completed" ? "Verified" : "Processing"}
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
      
      {/* Footer */}
      <div className="mt-12 pt-8 border-t border-[#1e293b] flex justify-between items-center text-xs font-semibold tracking-wider text-slate-500">
         <p>© 2024 CARBON LEDGER INDIA • PRECISION CARBON PROTOCOL</p>
         <div className="flex gap-6">
            <Link href="#" className="hover:text-slate-300 transition-colors">PRIVACY</Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">PROTOCOL API</Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">NETWORK STATUS</Link>
         </div>
      </div>
    </AppLayout>
  );
}
