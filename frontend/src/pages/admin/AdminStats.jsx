import { useQuery } from "@tanstack/react-query";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { apiFetch } from "../../api/client";
import { formatINR, effectiveUnitPrice } from "../../utils/format";

const COLORS = ["#16a34a", "#0ea5e9", "#f59e0b", "#a855f7", "#ec4899", "#64748b"];

async function fetchStats() {
  return apiFetch("/api/admin/stats");
}

export function AdminStatsPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-stats"], queryFn: fetchStats });

  if (isLoading) return <p className="text-slate-500">Loading analytics…</p>;
  if (error) return <p className="text-red-600">{error.message}</p>;

  const pieData = (data.categoryBreakdown || []).map((c) => ({
    name: c.category,
    value: c.productCount,
  }));

  const barData = (data.bestSellers || []).map((p) => ({
    name: p.name.length > 18 ? `${p.name.slice(0, 18)}…` : p.name,
    sold: p.soldCount,
    revenue: effectiveUnitPrice(p.price, p.discountPercent) * p.soldCount,
  }));

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-slate-900">Analytics</h1>
      <p className="mt-1 text-slate-600">Low stock, bestsellers, and category mix for the Indian store.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-slate-900">Products by category</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-slate-900">Best sellers (units)</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-25} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} />
                <Tooltip
                  formatter={(value, key) =>
                    key === "revenue" ? formatINR(value) : value
                  }
                />
                <Bar dataKey="sold" fill="#16a34a" name="Units sold" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-red-800">Low in stock</h2>
          <p className="text-sm text-slate-500">Threshold: {data.lowStockThreshold} units</p>
          <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto">
            {(data.lowStockProducts || []).map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
              >
                <span className="font-medium text-slate-800">{p.name}</span>
                <span className={p.stock <= 0 ? "font-bold text-red-600" : "text-amber-700"}>{p.stock} left</span>
              </li>
            ))}
            {(data.lowStockProducts || []).length === 0 && (
              <li className="py-6 text-center text-slate-500">All products above threshold.</li>
            )}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-slate-900">Top sellers detail</h2>
          <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto text-sm">
            {(data.bestSellers || []).map((p) => (
              <li key={p.id} className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-slate-800">{p.name}</span>
                <span className="shrink-0 text-slate-600">{p.soldCount} sold</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
