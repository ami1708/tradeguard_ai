"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Shield, AlertTriangle, TrendingUp, TrendingDown, Minus, ArrowLeft, CheckCircle, AlertCircle, Info } from "lucide-react";

interface Holding {
  name: string;
  ticker: string;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
}

interface Alert {
  type: "danger" | "warning" | "info";
  title: string;
  message: string;
}

interface Rebalancing {
  ticker: string;
  action: "REDUCE" | "INCREASE" | "HOLD";
  currentAllocation: number;
  targetAllocation: number;
  reason: string;
}

interface Analysis {
  riskScore: number;
  riskLevel: string;
  riskSummary: string;
  alerts: Alert[];
  rebalancing: Rebalancing[];
  sectorAnalysis: string;
  topRisk: string;
  recommendation: string;
}

const PIE_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#f97316"];

const RISK_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  LOW: { color: "#10b981", bg: "#10b98122", label: "Low Risk" },
  MEDIUM: { color: "#f59e0b", bg: "#f59e0b22", label: "Medium Risk" },
  HIGH: { color: "#ef4444", bg: "#ef444422", label: "High Risk" },
  CRITICAL: { color: "#dc2626", bg: "#dc262622", label: "Critical Risk" },
};

function RiskMeter({ score, level }: { score: number; level: string }) {
  const config = RISK_CONFIG[level] || RISK_CONFIG.MEDIUM;
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#1e2d4a" strokeWidth="12" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            stroke={config.color} strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease", filter: `drop-shadow(0 0 8px ${config.color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{score}</span>
          <span className="text-xs" style={{ color: "#64748b" }}>/ 100</span>
        </div>
      </div>
      <span className="mt-2 px-3 py-1 rounded-full text-xs font-semibold" style={{ background: config.bg, color: config.color }}>
        {config.label}
      </span>
    </div>
  );
}

function AlertCard({ alert }: { alert: Alert }) {
  const styles = {
    danger: { icon: AlertCircle, color: "#ef4444", bg: "#ef444411", border: "#ef444433" },
    warning: { icon: AlertTriangle, color: "#f59e0b", bg: "#f59e0b11", border: "#f59e0b33" },
    info: { icon: Info, color: "#3b82f6", bg: "#3b82f611", border: "#3b82f633" },
  };
  const s = styles[alert.type];
  const Icon = s.icon;
  return (
    <div className="flex gap-3 p-3 rounded-lg" style={{ background: s.bg, border: `1px solid ${s.border}` }}>
      <Icon size={16} style={{ color: s.color, flexShrink: 0, marginTop: 2 }} />
      <div>
        <p className="text-sm font-medium text-white">{alert.title}</p>
        <p className="text-xs mt-0.5" style={{ color: "#94a3b8" }}>{alert.message}</p>
      </div>
    </div>
  );
}

function ActionBadge({ action }: { action: string }) {
  const styles = {
    REDUCE: { color: "#ef4444", bg: "#ef444422", icon: TrendingDown },
    INCREASE: { color: "#10b981", bg: "#10b98122", icon: TrendingUp },
    HOLD: { color: "#94a3b8", bg: "#94a3b822", icon: Minus },
  };
  const s = styles[action as keyof typeof styles] || styles.HOLD;
  const Icon = s.icon;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold" style={{ background: s.bg, color: s.color }}>
      <Icon size={10} /> {action}
    </span>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState<{ holdings: Holding[]; analysis: Analysis } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("tradeguard_result");
    if (!stored) { router.push("/"); return; }
    setData(JSON.parse(stored));
  }, [router]);

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)" }}>
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p style={{ color: "#94a3b8" }}>Loading analysis...</p>
      </div>
    </div>
  );

  const { holdings, analysis } = data;
  const totalValue = holdings.reduce((s, h) => s + h.quantity * h.currentPrice, 0);
  const totalPnL = holdings.reduce((s, h) => s + (h.currentPrice - h.buyPrice) * h.quantity, 0);
  const pieData = holdings.map((h, i) => ({
    name: h.ticker,
    value: Math.round(h.quantity * h.currentPrice / totalValue * 100),
    fill: PIE_COLORS[i % PIE_COLORS.length],
  }));

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      {/* Navbar */}
      <nav className="border-b px-6 py-4 flex items-center justify-between" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
        <div className="flex items-center gap-2">
          <Shield className="text-blue-400" size={24} />
          <span className="text-xl font-bold text-white">TradeGuard <span className="text-blue-400">AI</span></span>
        </div>
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-sm transition-colors hover:text-white"
          style={{ color: "#94a3b8" }}
        >
          <ArrowLeft size={14} /> Edit Portfolio
        </button>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Top Stats */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Portfolio Value", value: `₹${totalValue.toLocaleString("en-IN")}`, color: "text-white" },
            { label: "Total P&L", value: `${totalPnL >= 0 ? "+" : ""}₹${totalPnL.toLocaleString("en-IN")}`, color: totalPnL >= 0 ? "text-green-400" : "text-red-400" },
            { label: "Holdings", value: `${holdings.length} Stocks`, color: "text-white" },
            { label: "Risk Score", value: `${analysis.riskScore}/100`, color: analysis.riskScore > 70 ? "text-red-400" : analysis.riskScore > 40 ? "text-yellow-400" : "text-green-400" },
          ].map(stat => (
            <div key={stat.label} className="card p-4">
              <p className="text-xs mb-1" style={{ color: "#64748b" }}>{stat.label}</p>
              <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Risk Meter + Summary */}
          <div className="card p-6 flex flex-col items-center gap-4">
            <h2 className="text-sm font-semibold text-white self-start">Risk Assessment</h2>
            <RiskMeter score={analysis.riskScore} level={analysis.riskLevel} />
            <p className="text-sm text-center" style={{ color: "#94a3b8" }}>{analysis.riskSummary}</p>
            <div className="w-full p-3 rounded-lg text-sm" style={{ background: "#0d1117", border: "1px solid var(--border)" }}>
              <p className="text-xs mb-1" style={{ color: "#64748b" }}>Top Risk</p>
              <p className="text-red-400 font-medium">{analysis.topRisk}</p>
            </div>
          </div>

          {/* Pie Chart */}
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-white mb-4">Portfolio Allocation</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3} stroke="none" />
                <Tooltip
                  formatter={(v) => [`${v}%`, ""]}
                  contentStyle={{ background: "#0f1629", border: "1px solid #1e2d4a", borderRadius: 8, color: "#e2e8f0" }}
                />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: "#94a3b8", fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Alerts */}
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-white mb-4">Risk Alerts</h2>
            <div className="space-y-3">
              {analysis.alerts.map((alert, i) => <AlertCard key={i} alert={alert} />)}
            </div>
          </div>
        </div>

        {/* Rebalancing */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-white mb-4">AI Rebalancing Plan</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ color: "#64748b", borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left pb-3 font-medium">Stock</th>
                  <th className="text-center pb-3 font-medium">Action</th>
                  <th className="text-right pb-3 font-medium">Current %</th>
                  <th className="text-right pb-3 font-medium">Target %</th>
                  <th className="text-right pb-3 font-medium">Change</th>
                  <th className="text-left pb-3 font-medium pl-4">Reason</th>
                </tr>
              </thead>
              <tbody>
                {analysis.rebalancing.map((r, i) => {
                  const change = r.targetAllocation - r.currentAllocation;
                  return (
                    <tr key={i} style={{ borderBottom: "1px solid var(--border)" }} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 font-mono text-blue-400 font-medium">{r.ticker}</td>
                      <td className="py-3 text-center"><ActionBadge action={r.action} /></td>
                      <td className="py-3 text-right text-white">{r.currentAllocation}%</td>
                      <td className="py-3 text-right text-white">{r.targetAllocation}%</td>
                      <td className={`py-3 text-right font-medium ${change > 0 ? "text-green-400" : change < 0 ? "text-red-400" : "text-gray-400"}`}>
                        {change > 0 ? "+" : ""}{change.toFixed(1)}%
                      </td>
                      <td className="py-3 pl-4 text-xs" style={{ color: "#94a3b8" }}>{r.reason}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommendation */}
        <div className="card p-6 gradient-border">
          <div className="flex items-start gap-3">
            <CheckCircle className="text-blue-400 mt-0.5 flex-shrink-0" size={18} />
            <div>
              <h2 className="text-sm font-semibold text-white mb-2">AI Recommendation</h2>
              <p className="text-sm leading-relaxed" style={{ color: "#94a3b8" }}>{analysis.recommendation}</p>
              <p className="text-xs mt-3" style={{ color: "#475569" }}>{analysis.sectorAnalysis}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
