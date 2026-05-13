import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setUser, logout } from "./store/authSlice";
import { apiFetch } from "./api/client";
import { Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ShopPage } from "./pages/Shop";
import { LoginPage } from "./pages/Login";
import { RegisterPage } from "./pages/Register";
import { CartPage } from "./pages/Cart";
import { CheckoutPage } from "./pages/Checkout";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminDashboardPage } from "./pages/admin/AdminDashboard";
import { AdminProductsPage } from "./pages/admin/AdminProducts";
import { AdminStatsPage } from "./pages/admin/AdminStats";

export default function App() {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const me = await apiFetch("/api/auth/me");
        if (!cancelled) dispatch(setUser(me.user));
      } catch {
        if (!cancelled) dispatch(logout());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, dispatch]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/40 to-slate-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<ShopPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="stats" element={<AdminStatsPage />} />
        </Route>
      </Routes>
    </div>
  );
}
