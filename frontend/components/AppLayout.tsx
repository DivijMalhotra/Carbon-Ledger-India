"use client";
import { useAuth } from "@/lib/auth-context";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import { PageLoader } from "@/components/Spinner";
import Link from "next/link";
import clsx from "clsx";
import { LayoutGrid, Upload, ShoppingCart, Wallet, HelpCircle, LogOut, CheckCircle } from "lucide-react";

const SIDEBAR_NAV = [
  { href: "/dashboard", label: "DASHBOARD", icon: LayoutGrid },
  { href: "/upload", label: "UPLOAD", icon: Upload },
  { href: "/marketplace", label: "MARKETPLACE", icon: ShoppingCart },
  { href: "/wallet", label: "WALLET", icon: Wallet },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.push("/auth/login");
  }, [loading, user, router]);

  if (loading) return <PageLoader />;
  if (!user) return null;

  return (
    <div className="min-h-screen flex bg-[#0b0f19] text-slate-300 font-body">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#1e293b] hidden md:flex flex-col flex-shrink-0 bg-[#0b0f19] z-10">
        {/* Logo Header */}
        <div className="h-20 flex items-center px-6 border-b border-[#1e293b]">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="font-display font-bold text-xl text-white">
              Carbon <span className="text-acid">Ledger India</span>
            </span>
          </Link>
        </div>

        {/* Profile Info */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 mb-6 bg-[#121722] rounded-xl p-3 border border-[#1e293b]">
             <div className="w-10 h-10 rounded-lg bg-acid/10 border border-acid/20 flex items-center justify-center flex-shrink-0">
               <CheckCircle className="w-5 h-5 text-acid" />
             </div>
             <div className="overflow-hidden">
               <p className="text-sm font-bold text-white truncate">{user.username}</p>
               <p className="text-[10px] text-acid font-medium uppercase tracking-wider mt-0.5">Carbon Grade: A+</p>
             </div>
          </div>
          
          <Link href="/upload" className="block text-center w-full bg-acid text-[#0b0f19] font-display font-bold py-3.5 px-4 rounded-xl hover:brightness-110 active:scale-95 transition-all text-sm mb-2">
            UPLOAD BILL
          </Link>
        </div>

        {/* Nav Links */}
        <div className="flex-1 px-4 py-2 space-y-1 overflow-y-auto mt-2">
          {SIDEBAR_NAV.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || (href === "/dashboard" && pathname.startsWith("/dashboard"));
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wider transition-all",
                  isActive 
                    ? "text-white border-l-[3px] border-acid bg-slate-800/30 rounded-l-md" 
                    : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/10"
                )}
              >
                <Icon className={clsx("w-5 h-5", isActive ? "text-acid" : "text-slate-500")} />
                {label}
              </Link>
            )
          })}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-[#1e293b] space-y-1">
           <button className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold tracking-wider text-slate-500 hover:text-slate-300 transition-all rounded-xl hover:bg-slate-800/10">
             <HelpCircle className="w-5 h-5" />
             SUPPORT
           </button>
           <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold tracking-wider text-red-500 hover:text-red-400 transition-all rounded-xl hover:bg-red-500/10">
             <LogOut className="w-5 h-5" />
             LOGOUT
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0b0f19]">
        <Navbar />
        <main className="flex-1 overflow-y-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
