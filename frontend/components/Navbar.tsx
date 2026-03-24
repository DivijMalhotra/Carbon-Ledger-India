"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, LayoutDashboard, Upload, ShoppingCart, Wallet, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import clsx from "clsx";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/marketplace", label: "Marketplace", icon: ShoppingCart },
  { href: "/wallet", label: "Wallet", icon: Wallet },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-acid flex items-center justify-center">
              <Leaf className="w-4 h-4 text-slate-950" />
            </div>
            <span className="font-display font-bold text-lg text-white">CarbonChain</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  pathname.startsWith(href)
                    ? "bg-carbon-500/15 text-carbon-400 border border-carbon-500/25"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>

          {/* User info + logout */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-500">Signed in as</p>
              <p className="text-sm font-medium text-slate-200">{user?.username}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-carbon-500/10 border border-carbon-500/20 rounded-lg px-3 py-1.5">
              <span className="text-xs text-slate-400">Balance</span>
              <span className="text-sm font-display font-bold text-acid">
                {user?.token_balance?.toFixed(2) ?? "0.00"} CT
              </span>
            </div>
            <button onClick={logout} className="btn-ghost text-sm text-slate-500 hover:text-red-400 px-3">
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button onClick={() => setOpen(!open)} className="md:hidden text-slate-400 p-2">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-slate-900 border-t border-slate-800 px-4 py-4 flex flex-col gap-2">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium",
                pathname.startsWith(href)
                  ? "bg-carbon-500/15 text-carbon-400"
                  : "text-slate-400"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
          <button onClick={logout} className="flex items-center gap-3 px-4 py-3 text-sm text-red-400">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}
