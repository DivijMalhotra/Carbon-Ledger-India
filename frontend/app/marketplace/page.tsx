"use client";

import { useEffect, useState, useCallback } from "react";
import AppLayout from "@/components/AppLayout";
import { ListingsTable, CreateListingForm } from "@/components/TradingInterface";
import { marketAPI } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import Spinner from "@/components/Spinner";
import { ShoppingCart, History, PlusCircle, Tag } from "lucide-react";
import clsx from "clsx";

interface Listing {
  id: number;
  seller_id: number;
  seller_username: string;
  token_amount: number;
  price_per_token: number;
  total_price: number;
  status: string;
  listed_at: string;
  description: string;
}

interface TradeHistory {
  id: number;
  token_amount: number;
  price_per_token: number;
  total_price: number;
  status: string;
  seller_username: string;
  buyer_username: string | null;
  sold_at: string;
  role: "seller" | "buyer";
}

type Tab = "browse" | "sell" | "my-listings" | "history";

export default function MarketplacePage() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<Tab>("browse");
  const [listings, setListings] = useState<Listing[]>([]);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [history, setHistory] = useState<TradeHistory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [l, ml, h] = await Promise.all([
        marketAPI.listings(),
        marketAPI.myListings(),
        marketAPI.tradeHistory(),
      ]);
      setListings(l.data);
      setMyListings(ml.data);
      setHistory(h.data);
    } finally {
      setLoading(false);
      refreshUser();
    }
  }, []);

  useEffect(() => { fetchAll(); }, []);

  const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "browse", label: "Browse", icon: ShoppingCart },
    { id: "sell", label: "Sell Tokens", icon: PlusCircle },
    { id: "my-listings", label: "My Listings", icon: Tag },
    { id: "history", label: "History", icon: History },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-1">Marketplace</h1>
          <p className="text-slate-400">Buy and sell Carbon Tokens with other verified users.</p>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Listings", value: listings.length },
            { label: "Your Balance", value: `${(user?.token_balance ?? 0).toFixed(4)} CT` },
            { label: "Your Listings", value: myListings.filter(l => l.status === "active").length },
            { label: "Total Trades", value: history.length },
          ].map(({ label, value }) => (
            <div key={label} className="stat-card">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
              <p className="font-display font-bold text-xl text-white">{value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-900 rounded-xl p-1 w-fit">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                tab === id
                  ? "bg-carbon-500/20 text-carbon-300 border border-carbon-500/30"
                  : "text-slate-500 hover:text-slate-300"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <>
            {tab === "browse" && (
              <ListingsTable
                listings={listings}
                currentUserId={user?.id ?? 0}
                userBalance={user?.token_balance ?? 0}
                onRefresh={fetchAll}
              />
            )}

            {tab === "sell" && (
              <div className="max-w-md">
                <CreateListingForm balance={user?.token_balance ?? 0} onSuccess={() => { fetchAll(); setTab("my-listings"); }} />
              </div>
            )}

            {tab === "my-listings" && (
              <div className="space-y-3">
                {myListings.length === 0 ? (
                  <div className="card text-center py-12 text-slate-500">
                    <Tag className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p>You haven&apos;t created any listings yet.</p>
                  </div>
                ) : myListings.map((l) => (
                  <div key={l.id} className="card flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-white">{l.token_amount.toFixed(2)} CT @ ${l.price_per_token.toFixed(2)}</p>
                      <p className="text-sm text-slate-400">{l.description || "No description"}</p>
                      <p className="text-xs text-slate-500 mt-1">{new Date(l.listed_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={clsx(
                        "badge text-xs",
                        l.status === "active" ? "badge-green" :
                        l.status === "sold" ? "badge-slate" : "badge-red"
                      )}>
                        {l.status}
                      </span>
                      {l.status === "active" && (
                        <button
                          onClick={async () => { await marketAPI.cancel(l.id); fetchAll(); }}
                          className="text-xs text-red-400 hover:text-red-300 transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "history" && (
              <div className="space-y-3">
                {history.length === 0 ? (
                  <div className="card text-center py-12 text-slate-500">
                    <History className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p>No trade history yet.</p>
                  </div>
                ) : history.map((t) => (
                  <div key={t.id} className="card flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={clsx("badge text-xs", t.role === "buyer" ? "badge-green" : "badge-yellow")}>
                          {t.role === "buyer" ? "Bought" : "Sold"}
                        </span>
                        <p className="font-semibold text-white text-sm">{t.token_amount.toFixed(2)} CT</p>
                      </div>
                      <p className="text-xs text-slate-500">
                        {t.role === "buyer"
                          ? `From @${t.seller_username}`
                          : `To @${t.buyer_username ?? "?"}`}
                        {" · "}{t.sold_at ? new Date(t.sold_at).toLocaleDateString() : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display font-bold text-white">${t.total_price.toFixed(2)}</p>
                      <p className="text-xs text-slate-500">${t.price_per_token.toFixed(2)}/CT</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
