"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import UploadForm from "@/components/UploadForm";
import { uploadAPI } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import Spinner from "@/components/Spinner";
import { FileText, Zap, AlertCircle } from "lucide-react";
import clsx from "clsx";

interface Upload {
  id: number;
  bill_month: string;
  provider: string;
  units_consumed: number;
  carbon_kg: number;
  tokens_earned: number;
  analysis_status: string;
  uploaded_at: string;
  original_filename: string;
}

export default function UploadPage() {
  const { refreshUser } = useAuth();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = () => {
    uploadAPI.history().then((r) => setUploads(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleSuccess = () => {
    fetchHistory();
    refreshUser();
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-1">Upload Utility Bill</h1>
          <p className="text-slate-400">Our AI extracts consumption data and calculates your carbon footprint.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload form */}
          <div className="space-y-4">
            <UploadForm onSuccess={handleSuccess} />

            {/* How it works */}
            <div className="card bg-slate-900/50">
              <h3 className="font-display font-semibold text-white mb-3 text-sm">How it works</h3>
              <ol className="space-y-2">
                {[
                  "Upload your electricity bill (PDF or image)",
                  "AI extracts units consumed using OCR",
                  "Carbon footprint is calculated (0.82 kg CO₂/kWh)",
                  "Earn Carbon Tokens if below the 300 kWh baseline",
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-400">
                    <span className="w-5 h-5 rounded-full bg-carbon-500/15 border border-carbon-500/25 text-carbon-400 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Upload history */}
          <div>
            <h2 className="font-display font-semibold text-lg text-white mb-4">Upload History</h2>
            {loading ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : uploads.length === 0 ? (
              <div className="card text-center py-12 text-slate-500">
                <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No uploads yet. Start by uploading a bill!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {uploads.map((u) => (
                  <div key={u.id} className="card p-4 hover:border-slate-700 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 text-slate-400" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-200 text-sm">{u.bill_month || u.original_filename}</p>
                          <p className="text-xs text-slate-500">{u.provider || "Unknown Provider"} · {new Date(u.uploaded_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className={u.analysis_status === "completed" ? "badge-green text-xs" : "badge-slate text-xs"}>
                        {u.analysis_status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-800/60">
                      <div className="text-center">
                        <p className="text-xs text-slate-500">kWh</p>
                        <p className="font-display font-semibold text-sm text-slate-200">{u.units_consumed}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-slate-500">CO₂ kg</p>
                        <p className="font-display font-semibold text-sm text-orange-400">{u.carbon_kg.toFixed(2)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-slate-500">CT Earned</p>
                        <p className={clsx("font-display font-semibold text-sm", u.tokens_earned > 0 ? "text-acid" : "text-slate-500")}>
                          {u.tokens_earned > 0 ? `+${u.tokens_earned.toFixed(3)}` : "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
