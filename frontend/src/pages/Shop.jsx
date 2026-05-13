import { useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { addToCart } from "../store/cartSlice";
import { apiFetch } from "../api/client";
import { formatINR, effectiveUnitPrice } from "../utils/format";

async function fetchProducts(q) {
  const qs = q ? `?q=${encodeURIComponent(q)}` : "";
  return apiFetch(`/api/products${qs}`);
}

export function ShopPage() {
  const dispatch = useDispatch();
  const { data, isLoading, error } = useQuery({
    queryKey: ["products", ""],
    queryFn: () => fetchProducts(""),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-slate-500">Loading products…</div>
    );
  }
  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-red-600">
        {error.message || "Could not load products"}
      </div>
    );
  }

  const products = data?.products || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900">Shop for your pets</h1>
        <p className="mt-2 text-slate-600">Prices in Indian Rupees (₹). Fast delivery across India.</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => {
          const unit = effectiveUnitPrice(p.price, p.discountPercent);
          return (
            <article
              key={p.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{p.category}</p>
                <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">{p.name}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.description}</p>
                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  {p.discountPercent > 0 ? (
                    <>
                      <span className="text-lg font-bold text-slate-900">{formatINR(unit)}</span>
                      <span className="text-sm text-slate-400 line-through">{formatINR(p.price)}</span>
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                        {p.discountPercent}% off
                      </span>
                    </>
                  ) : (
                    <span className="text-lg font-bold text-slate-900">{formatINR(p.price)}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(addToCart(p))}
                  className="mt-4 w-full rounded-lg bg-brand-600 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Add to cart
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {products.length === 0 && (
        <p className="py-12 text-center text-slate-500">No products available right now. Check back soon.</p>
      )}
    </div>
  );
}
