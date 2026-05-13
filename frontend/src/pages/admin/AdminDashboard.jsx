import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../../api/client";
import { formatINR } from "../../utils/format";

async function fetchStats() {
  return apiFetch("/api/admin/stats");
}

export function AdminDashboardPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-stats"], queryFn: fetchStats });

  if (isLoading) return <p className="text-slate-500">Loading dashboard…</p>;
  if (error) return <p className="text-red-600">{error.message}</p>;

  const low = data?.lowStockProducts || [];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-slate-900">Admin dashboard</h1>
      <p className="mt-1 text-slate-600">Manage Awesome Pet Shop catalogue and insights.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Revenue (paid orders)</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900">
            {formatINR(data.revenueRupees || 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Paid orders</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900">{data.paidOrdersCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending payment</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-700">{data.pendingOrdersCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Low stock alerts</p>
          <p className="mt-1 font-display text-2xl font-bold text-red-600">{low.length}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/admin/products"
          className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Manage products
        </Link>
        <Link
          to="/admin/stats"
          className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50"
        >
          View analytics
        </Link>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl font-semibold text-slate-900">Low stock preview</h2>
        <p className="text-sm text-slate-500">
          Threshold: {data.lowStockThreshold} units — see full list on Stats.
        </p>
        <ul className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {low.slice(0, 5).map((p) => (
            <li key={p.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="font-medium text-slate-800">{p.name}</span>
              <span className={p.stock <= 0 ? "font-semibold text-red-600" : "text-amber-700"}>
                {p.stock} in stock
              </span>
            </li>
          ))}
          {low.length === 0 && (
            <li className="px-4 py-6 text-center text-slate-500">No low stock items. Great job!</li>
          )}
        </ul>
      </div>
    </div>
  );
}
