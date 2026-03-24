"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wallet, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import clsx from "clsx";

const TOP_NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/upload", label: "Upload" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/wallet", label: "Wallet" },
];

export default function Navbar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-[#0b0f19]/90 backdrop-blur-md border-b border-[#1e293b]">
      <div className="flex items-center justify-between h-20 px-4 sm:px-8">
        
        {/* Mobile Logo & Toggle */}
        <div className="flex items-center gap-3 md:hidden">
          <button onClick={() => setOpen(!open)} className="text-slate-400 p-2 -ml-2">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="font-display font-bold text-lg text-white">
            Carbon <span className="text-acid">Ledger</span>
          </span>
        </div>

        {/* Desktop Top Links */}
        <div className="hidden md:flex items-center gap-8 h-full">
          {TOP_NAV.map(({ href, label }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "relative h-full flex items-center text-[15px] font-medium transition-all px-1",
                  isActive ? "text-white" : "text-slate-400 hover:text-slate-200"
                )}
              >
                {label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-acid rounded-t-full shadow-[0_-2px_8px_rgba(204,255,0,0.5)]" />
                )}
              </Link>
            )
          })}
        </div>

        {/* Right side tools */}
        <div className="flex items-center gap-5">
           {/* Token Balance */}
           <div className="flex items-center gap-2.5 bg-[#121722] border border-[#1e293b] rounded-xl px-4 py-2 hidden sm:flex">
             <Wallet className="w-4 h-4 text-acid" />
             <span className="font-display font-bold text-sm text-acid tracking-wide">
               {user?.token_balance?.toFixed(2) ?? "0.00"} CT
             </span>
           </div>
           
           {/* Profile */}
           <div className="flex items-center gap-3 border-l border-[#1e293b] pl-5">
             <span className="text-sm font-medium text-slate-300 hidden sm:block">{user?.username}</span>
             <div className="w-9 h-9 rounded-full bg-slate-800 border-2 border-[#1e293b] overflow-hidden flex items-center justify-center">
                <span className="text-xs font-bold text-slate-300">{user?.username?.charAt(0).toUpperCase()}</span>
             </div>
           </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-[#0b0f19] border-t border-[#1e293b] px-4 py-4 flex flex-col gap-2">
          {TOP_NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium",
                pathname.startsWith(href)
                  ? "bg-acid/10 text-acid"
                  : "text-slate-400"
              )}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
