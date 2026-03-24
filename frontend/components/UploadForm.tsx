"use client";

import { useState, useRef, DragEvent } from "react";
import { Upload, FileText, Image, X, CheckCircle, AlertCircle, Zap } from "lucide-react";
import { uploadAPI } from "@/lib/api";
import Spinner from "./Spinner";
import clsx from "clsx";

interface UploadResult {
  units_consumed: number;
  carbon_kg: number;
  tokens_earned: number;
  bill_month: string;
  provider: string;
  analysis_status: string;
}

interface Props {
  onSuccess?: (result: UploadResult) => void;
}

export default function UploadForm({ onSuccess }: Props) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Manual entry state
  const [mode, setMode] = useState<"file" | "manual">("file");
  const [units, setUnits] = useState("");
  const [month, setMonth] = useState("");
  const [provider, setProvider] = useState("");

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) validateAndSet(dropped);
  };

  const validateAndSet = (f: File) => {
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!allowed.includes(f.type)) {
      setError("Only PDF, JPG, PNG files are allowed.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError("File must be under 10 MB.");
      return;
    }
    setError("");
    setFile(f);
    setResult(null);
  };

  const handleSubmitFile = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const res = await uploadAPI.uploadBill(file);
      setResult(res.data);
      onSuccess?.(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async () => {
    if (!units || isNaN(Number(units))) {
      setError("Please enter valid units consumed.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await uploadAPI.manualEntry({
        units_consumed: parseFloat(units),
        bill_month: month,
        provider,
      });
      setResult(res.data);
      onSuccess?.(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError("");
    setUnits("");
    setMonth("");
    setProvider("");
  };

  if (result) {
    return (
      <div className="card animate-fade-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-carbon-500/15 border border-carbon-500/30 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-carbon-400" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-white">Analysis Complete</h3>
            <p className="text-slate-400 text-sm">{result.bill_month} · {result.provider || "Unknown Provider"}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-800/50 rounded-xl p-4 text-center">
            <p className="text-xs text-slate-500 mb-1">Units Used</p>
            <p className="font-display font-bold text-xl text-white">{result.units_consumed}</p>
            <p className="text-xs text-slate-500">kWh</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 text-center">
            <p className="text-xs text-slate-500 mb-1">CO₂ Emitted</p>
            <p className="font-display font-bold text-xl text-orange-400">{result.carbon_kg.toFixed(1)}</p>
            <p className="text-xs text-slate-500">kg CO₂</p>
          </div>
          <div className="bg-carbon-500/10 border border-carbon-500/20 rounded-xl p-4 text-center">
            <p className="text-xs text-carbon-500 mb-1">Tokens Earned</p>
            <p className="font-display font-bold text-xl text-acid">{result.tokens_earned.toFixed(4)}</p>
            <p className="text-xs text-carbon-500">CT</p>
          </div>
        </div>

        {result.tokens_earned > 0 && (
          <div className="flex items-center gap-2 bg-carbon-500/5 border border-carbon-500/20 rounded-xl px-4 py-3 mb-4">
            <Zap className="w-4 h-4 text-acid flex-shrink-0" />
            <p className="text-sm text-carbon-300">
              You consumed below the baseline — <strong className="text-acid">{result.tokens_earned.toFixed(4)} CT</strong> minted to your wallet!
            </p>
          </div>
        )}

        <button onClick={reset} className="btn-outline w-full">Upload Another Bill</button>
      </div>
    );
  }

  return (
    <div className="card">
      {/* Mode toggle */}
      <div className="flex bg-slate-800/50 rounded-xl p-1 mb-6">
        {(["file", "manual"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); reset(); }}
            className={clsx(
              "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
              mode === m
                ? "bg-carbon-500/20 text-carbon-300 border border-carbon-500/30"
                : "text-slate-500 hover:text-slate-300"
            )}
          >
            {m === "file" ? "Upload Bill" : "Manual Entry"}
          </button>
        ))}
      </div>

      {mode === "file" ? (
        <>
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={clsx(
              "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 mb-4",
              dragActive
                ? "border-carbon-500 bg-carbon-500/5"
                : file
                ? "border-carbon-500/50 bg-carbon-500/5"
                : "border-slate-700 hover:border-carbon-500/50 hover:bg-slate-800/30"
            )}
          >
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => e.target.files?.[0] && validateAndSet(e.target.files[0])}
            />
            {file ? (
              <div className="flex flex-col items-center gap-3">
                {file.type === "application/pdf"
                  ? <FileText className="w-10 h-10 text-carbon-400" />
                  : <Image className="w-10 h-10 text-carbon-400" />}
                <p className="font-medium text-slate-200">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-400"
                >
                  <X className="w-3 h-3" /> Remove
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-slate-700/50 flex items-center justify-center">
                  <Upload className="w-7 h-7 text-slate-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-300 mb-1">Drop your utility bill here</p>
                  <p className="text-sm text-slate-500">PDF, JPG, or PNG · up to 10 MB</p>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <button
            onClick={handleSubmitFile}
            disabled={!file || loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? <><Spinner size="sm" /> Analyzing…</> : <><Zap className="w-4 h-4" /> Analyze Bill</>}
          </button>
        </>
      ) : (
        <>
          <div className="space-y-4 mb-4">
            <div>
              <label className="label">Units Consumed (kWh) *</label>
              <input
                type="number"
                className="input"
                placeholder="e.g. 245"
                value={units}
                onChange={(e) => setUnits(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Bill Month</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. March 2024"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Provider</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Tata Power"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <button
            onClick={handleManualSubmit}
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? <><Spinner size="sm" /> Calculating…</> : <><Zap className="w-4 h-4" /> Calculate Carbon</>}
          </button>
        </>
      )}
    </div>
  );
}
