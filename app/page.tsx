"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Trash2, TrendingUp, Shield, BarChart3 } from "lucide-react";

interface Holding {
  id: string;
  name: string;
  ticker: string;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
}

const SAMPLE: Holding[] = [
  { id: "1", name: "Reliance Industries", ticker: "RELIANCE", quantity: 50, buyPrice: 2400, currentPrice: 2950 },
  { id: "2", name: "Infosys", ticker: "INFY", quantity: 100, buyPrice: 1450, currentPrice: 1380 },
  { id: "3", name: "HDFC Bank", ticker: "HDFCBANK", quantity: 80, buyPrice: 1600, currentPrice: 1720 },
  { id: "4", name: "TCS", ticker: "TCS", quantity: 30, buyPrice: 3500, currentPrice: 3800 },
];

export default function Home() {
  const router = useRouter();
  const [holdings, setHoldings] = useState<Holding[]>(SAMPLE);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", ticker: "", quantity: "", buyPrice: "", currentPrice: "" });

  const totalValue = holdings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);

  function addHolding() {
    if (!form.name || !form.ticker || !form.quantity || !form.buyPrice || !form.currentPrice) return;
    setHoldings(prev => [...prev, {
      id: Date.now().toString(),
      name: form.name,
      ticker: form.ticker.toUpperCase(),
      quantity: Number(form.quantity),
      buyPrice: Number(form.buyPrice),
      currentPrice: Number(form.currentPrice),
    }]);
    setForm({ name: "", ticker: "", quantity: "", buyPrice: "", currentPrice: "" });
  }

  function removeHolding(id: string) {
    setHoldings(prev => prev.filter(h => h.id !== id));
  }

  async function analyze() {
    if (holdings.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holdings }),
      });
      const data = await res.json();
      localStorage.setItem("tradeguard_result", JSON.stringify({ holdings, analysis: data }));
      router.push("/dashboard");
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      {/* Navbar */}
      <nav className="border-b px-6 py-4 flex items-center justify-between" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
        <div className="flex items-center gap-2">
          <Shield className="text-blue-400" size={24} />
          <span className="text-xl font-bold text-white">TradeGuard <span className="text-blue-400">AI</span></span>
        </div>
        <div className="flex items-center gap-4 text-sm" style={{ color: "#94a3b8" }}>
          <span className="flex items-center gap-1"><BarChart3 size={14} /> Portfolio Risk Analyzer</span>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Hero */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4" style={{ background: "#1e3a5f", color: "#60a5fa", border: "1px solid #2563eb44" }}>
            <TrendingUp size={12} /> AI-Powered Risk Analysis
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">Know Your Portfolio Risk <span className="text-blue-400">Before It Hurts</span></h1>
          <p style={{ color: "#94a3b8" }}>Enter your holdings, get instant AI analysis of risk exposure, drift, and rebalancing recommendations.</p>
        </div>

        {/* Portfolio Table */}
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Your Holdings</h2>
            <span className="text-sm" style={{ color: "#94a3b8" }}>
              Total Value: <span className="text-green-400 font-semibold">₹{totalValue.toLocaleString("en-IN")}</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ color: "#64748b", borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left pb-3 font-medium">Stock</th>
                  <th className="text-right pb-3 font-medium">Ticker</th>
                  <th className="text-right pb-3 font-medium">Qty</th>
                  <th className="text-right pb-3 font-medium">Buy Price</th>
                  <th className="text-right pb-3 font-medium">Current</th>
                  <th className="text-right pb-3 font-medium">Value</th>
                  <th className="text-right pb-3 font-medium">P&L</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody>
                {holdings.map(h => {
                  const value = h.quantity * h.currentPrice;
                  const pnl = (h.currentPrice - h.buyPrice) * h.quantity;
                  const pnlPct = ((h.currentPrice - h.buyPrice) / h.buyPrice * 100).toFixed(1);
                  const allocation = totalValue > 0 ? (value / totalValue * 100).toFixed(1) : "0";
                  return (
                    <tr key={h.id} style={{ borderBottom: "1px solid var(--border)" }} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 text-white font-medium">{h.name}</td>
                      <td className="py-3 text-right text-blue-400 font-mono text-xs">{h.ticker}</td>
                      <td className="py-3 text-right" style={{ color: "#94a3b8" }}>{h.quantity}</td>
                      <td className="py-3 text-right" style={{ color: "#94a3b8" }}>₹{h.buyPrice.toLocaleString()}</td>
                      <td className="py-3 text-right text-white">₹{h.currentPrice.toLocaleString()}</td>
                      <td className="py-3 text-right text-white">₹{value.toLocaleString("en-IN")} <span className="text-xs" style={{ color: "#64748b" }}>({allocation}%)</span></td>
                      <td className="py-3 text-right">
                        <span className={`font-medium ${pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                          {pnl >= 0 ? "+" : ""}₹{pnl.toLocaleString("en-IN")} ({pnlPct}%)
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button onClick={() => removeHolding(h.id)} className="text-red-400 hover:text-red-300 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Add Row */}
          <div className="mt-4 grid grid-cols-6 gap-2">
            {[
              { key: "name", placeholder: "Company name", col: "col-span-2" },
              { key: "ticker", placeholder: "TICKER" },
              { key: "quantity", placeholder: "Qty", type: "number" },
              { key: "buyPrice", placeholder: "Buy ₹", type: "number" },
              { key: "currentPrice", placeholder: "Current ₹", type: "number" },
            ].map(({ key, placeholder, col, type }) => (
              <input
                key={key}
                type={type || "text"}
                placeholder={placeholder}
                value={form[key as keyof typeof form]}
                onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                className={`${col || ""} px-3 py-2 rounded-lg text-sm text-white outline-none focus:border-blue-500 transition-colors`}
                style={{ background: "#0d1117", border: "1px solid var(--border)", color: "#e2e8f0" }}
              />
            ))}
            <button
              onClick={addHolding}
              className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ background: "#1e3a5f", color: "#60a5fa", border: "1px solid #2563eb44" }}
            >
              <PlusCircle size={14} /> Add
            </button>
          </div>
        </div>

        {/* Analyze Button */}
        <div className="text-center">
          <button
            onClick={analyze}
            disabled={loading || holdings.length === 0}
            className="px-10 py-4 rounded-xl text-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: loading ? "#1e3a5f" : "linear-gradient(135deg, #2563eb, #1d4ed8)", color: "white", boxShadow: "0 0 30px #2563eb44" }}
          >
            {loading ? "Analyzing with AI..." : "Analyze My Portfolio →"}
          </button>
          <p className="mt-3 text-xs" style={{ color: "#475569" }}>Powered by Claude AI • Takes 5-10 seconds</p>
        </div>
      </main>
    </div>
  );
}
