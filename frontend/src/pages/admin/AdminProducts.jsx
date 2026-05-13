import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../../api/client";
import { formatINR, effectiveUnitPrice } from "../../utils/format";

async function fetchAllProducts() {
  return apiFetch("/api/products/all");
}

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-products"],
    queryFn: fetchAllProducts,
  });

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    discountPercent: "0",
    stock: "",
    inStock: true,
    category: "General",
    imageUrl: "",
  });
  const [file, setFile] = useState(null);

  const createMutation = useMutation({
    mutationFn: async (fd) => apiFetch("/api/products", { method: "POST", body: fd }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, fd }) => apiFetch(`/api/products/${id}`, { method: "PATCH", body: fd }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setEditing(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetch(`/api/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  function resetForm() {
    setForm({
      name: "",
      description: "",
      price: "",
      discountPercent: "0",
      stock: "",
      inStock: true,
      category: "General",
      imageUrl: "",
    });
    setFile(null);
  }

  function buildFormData(includeFileRequirement) {
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("price", String(form.price));
    fd.append("discountPercent", String(form.discountPercent));
    fd.append("stock", String(form.stock));
    fd.append("inStock", form.inStock ? "true" : "false");
    fd.append("category", form.category);
    if (form.imageUrl) fd.append("imageUrl", form.imageUrl);
    if (file) fd.append("imageFile", file);
    if (includeFileRequirement && !file && !form.imageUrl) {
      throw new Error("Provide an image file or image URL");
    }
    return fd;
  }

  function handleCreate(e) {
    e.preventDefault();
    try {
      const fd = buildFormData(true);
      createMutation.mutate(fd);
    } catch (err) {
      alert(err.message);
    }
  }

  function handleUpdate(e) {
    e.preventDefault();
    if (!editing) return;
    try {
      const fd = buildFormData(false);
      if (!file && !form.imageUrl) {
        fd.append("imageUrl", editing.image);
      }
      updateMutation.mutate({ id: editing.id, fd });
    } catch (err) {
      alert(err.message);
    }
  }

  function startEdit(p) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description || "",
      price: String(p.price),
      discountPercent: String(p.discountPercent),
      stock: String(p.stock),
      inStock: p.inStock,
      category: p.category || "General",
      imageUrl: /^https?:/i.test(p.image) ? p.image : "",
    });
    setFile(null);
  }

  if (isLoading) return <p className="text-slate-500">Loading products…</p>;
  if (error) return <p className="text-red-600">{error.message}</p>;

  const products = data?.products || [];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-slate-900">Products</h1>
      <p className="mt-1 text-slate-600">Set price (₹), discount %, stock, and availability.</p>

      <form
        className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2"
        onSubmit={(e) => (editing ? handleUpdate(e) : handleCreate(e))}
      >
        <h2 className="md:col-span-2 font-display text-lg font-semibold text-slate-900">
          {editing ? `Edit: ${editing.name}` : "Add new product"}
        </h2>
        <div>
          <label className="text-sm font-medium text-slate-700">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Category</label>
          <input
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-slate-700">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={2}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Price (₹)</label>
          <input
            type="number"
            min={0}
            step="0.01"
            required
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Discount %</label>
          <input
            type="number"
            min={0}
            max={100}
            value={form.discountPercent}
            onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Stock units</label>
          <input
            type="number"
            min={0}
            required
            value={form.stock}
            onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </div>
        <div className="flex items-end gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => setForm((f) => ({ ...f, inStock: e.target.checked }))}
            />
            In stock (visible on shop)
          </label>
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-slate-700">Image URL (optional if uploading file)</label>
          <input
            value={form.imageUrl}
            onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
            placeholder="https://..."
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-slate-700">Image file</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mt-1 block w-full text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {editing ? "Save changes" : "Add product"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                resetForm();
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50"
            >
              Cancel edit
            </button>
          )}
        </div>
        {(createMutation.isError || updateMutation.isError) && (
          <p className="md:col-span-2 text-sm text-red-600">
            {(createMutation.error || updateMutation.error)?.message}
          </p>
        )}
      </form>

      <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Sold</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    <div>
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.category}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium">{formatINR(effectiveUnitPrice(p.price, p.discountPercent))}</span>
                  {p.discountPercent > 0 && (
                    <span className="ml-2 text-xs text-slate-400 line-through">{formatINR(p.price)}</span>
                  )}
                </td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3">{p.soldCount}</td>
                <td className="px-4 py-3 space-x-2">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="text-brand-700 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Delete this product?")) deleteMutation.mutate(p.id);
                    }}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
