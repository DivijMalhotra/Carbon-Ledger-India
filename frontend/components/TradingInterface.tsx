"use client";

import { useState } from "react";
import { ShoppingCart, Tag, X, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { marketAPI } from "@/lib/api";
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

interface Props {
  listings: Listing[];
  currentUserId: number;
  userBalance: number;
  onRefresh: () => void;
}

export function ListingsTable({ listings, currentUserId, userBalance, onRefresh }: Props) {
  const [buyingId, setBuyingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleBuy = async (id: number) => {
    setBuyingId(id);
    setMessage(null);
    try {
      const res = await marketAPI.buy(id);
      setMessage({ type: "ok", text: `Bought! New balance: ${res.data.new_balance?.toFixed(4)} CT` });
      onRefresh();
    } catch (err: any) {
      setMessage({ type: "err", text: err.response?.data?.detail || "Purchase failed." });
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <div>
      {message && (
        <div className={clsx(
          "flex items-center gap-2 text-sm rounded-xl px-4 py-3 mb-4",
          message.type === "ok"
            ? "bg-carbon-500/10 border border-carbon-500/20 text-carbon-300"
            : "bg-red-500/10 border border-red-500/20 text-red-400"
        )}>
          {message.type === "ok" ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
          <button className="ml-auto" onClick={() => setMessage(null)}><X className="w-3 h-3" /></button>
        </div>
      )}

      {listings.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <ShoppingCart className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No active listings right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((l) => (
            <div key={l.id} className="card flex items-center justify-between gap-4 hover:border-slate-700 transition-colors">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-acid/10 border border-acid/20 flex items-center justify-center flex-shrink-0">
                  <Tag className="w-5 h-5 text-acid" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-display font-semibold text-white">{l.token_amount.toFixed(2)} CT</p>
                    <span className="badge-green text-xs">Active</span>
                  </div>
                  <p className="text-sm text-slate-400 truncate">{l.description || `Listed by @${l.seller_username}`}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Seller: <span className="text-slate-400">@{l.seller_username}</span> ·{" "}
                    {new Date(l.listed_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <p className="font-display font-bold text-lg text-white">${l.price_per_token.toFixed(2)}<span className="text-xs text-slate-500 font-normal">/CT</span></p>
                <p className="text-xs text-slate-500 mb-2">Total: ${l.total_price.toFixed(2)}</p>
                {l.seller_id === currentUserId ? (
                  <span className="badge-slate text-xs">Your listing</span>
                ) : (
                  <button
                    onClick={() => handleBuy(l.id)}
                    disabled={buyingId === l.id}
                    className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
                  >
                    {buyingId === l.id
                      ? <><Loader2 className="w-3 h-3 animate-spin" /> Buying…</>
                      : <><ShoppingCart className="w-3 h-3" /> Buy</>}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface CreateListingProps {
  balance: number;
  onSuccess: () => void;
}

export function CreateListingForm({ balance, onSuccess }: CreateListingProps) {
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    const amt = parseFloat(amount);
    const prc = parseFloat(price);
    if (!amt || amt <= 0) { setError("Enter a valid token amount."); return; }
    if (!prc || prc <= 0) { setError("Enter a valid price."); return; }
    if (amt > balance) { setError("Insufficient token balance."); return; }

    setLoading(true);
    setError("");
    try {
      await marketAPI.createListing({ token_amount: amt, price_per_token: prc, description: desc });
      setAmount(""); setPrice(""); setDesc("");
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create listing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
        <Tag className="w-4 h-4 text-acid" /> List Tokens for Sale
      </h3>
      <div className="space-y-3 mb-4">
        <div>
          <label className="label">Amount (CT)</label>
          <input
            type="number"
            className="input"
            placeholder={`Max: ${balance.toFixed(4)}`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Price per CT (USD)</label>
          <input
            type="number"
            className="input"
            placeholder="e.g. 2.50"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Description (optional)</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. March savings batch"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
        </div>
      </div>

      {amount && price && (
        <div className="bg-carbon-500/5 border border-carbon-500/20 rounded-xl px-4 py-3 mb-4 text-sm">
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Total Value</span>
            <span className="text-white font-semibold">${(parseFloat(amount || "0") * parseFloat(price || "0")).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-500 text-xs">
            <span>Remaining Balance After Listing</span>
            <span>{(balance - parseFloat(amount || "0")).toFixed(4)} CT</span>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Listing…</> : "Create Listing"}
      </button>
    </div>
  );
}
