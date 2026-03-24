import axios from "axios";
import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("cc_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove("cc_token");
      if (typeof window !== "undefined") window.location.href = "/auth/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post("/api/auth/register", data),

  login: (data: { email: string; password: string }) =>
    api.post("/api/auth/login", data),

  me: () => api.get("/api/auth/me"),
};

// ── Upload ───────────────────────────────────────────────────────────────────

export const uploadAPI = {
  uploadBill: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.post("/api/upload/bill", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  manualEntry: (data: { units_consumed: number; bill_month: string; provider: string }) =>
    api.post("/api/upload/manual", data),

  history: () => api.get("/api/upload/history"),
};

// ── Carbon ───────────────────────────────────────────────────────────────────

export const carbonAPI = {
  summary: () => api.get("/api/carbon/summary"),
  estimate: (units: number) => api.post(`/api/carbon/estimate?units_consumed=${units}`),
};

// ── Tokens ───────────────────────────────────────────────────────────────────

export const tokenAPI = {
  wallet: () => api.get("/api/tokens/wallet"),
  balance: () => api.get("/api/tokens/balance"),
};

// ── Marketplace ──────────────────────────────────────────────────────────────

export const marketAPI = {
  listings: () => api.get("/api/marketplace/listings"),
  createListing: (data: { token_amount: number; price_per_token: number; description: string }) =>
    api.post("/api/marketplace/list", data),
  buy: (listing_id: number) => api.post("/api/marketplace/buy", { listing_id }),
  cancel: (id: number) => api.delete(`/api/marketplace/listing/${id}`),
  myListings: () => api.get("/api/marketplace/my-listings"),
  tradeHistory: () => api.get("/api/marketplace/history"),
};
