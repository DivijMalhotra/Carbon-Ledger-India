"use client";
import clsx from "clsx";

export default function Spinner({ size = "md", className = "" }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const sz = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-10 h-10" }[size];
  return (
    <div className={clsx("animate-spin rounded-full border-2 border-slate-700 border-t-carbon-500", sz, className)} />
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-slate-500 text-sm font-medium">Loading CarbonChain…</p>
      </div>
    </div>
  );
}
