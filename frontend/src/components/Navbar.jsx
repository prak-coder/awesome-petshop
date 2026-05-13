import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import { formatINR, lineTotal } from "../utils/format";

export function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((s) => s.auth);
  const cartItems = useSelector((s) => s.cart.items);
  const cartCount = cartItems.reduce((n, i) => n + i.quantity, 0);
  const cartTotal = cartItems.reduce((s, i) => s + lineTotal(i), 0);

  function handleLogout() {
    dispatch(logout());
    navigate("/login");
  }

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="font-display text-lg font-bold text-brand-700">
          Awesome Pet Shop
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" className={linkClass} end>
            Shop
          </NavLink>
          {token && user?.role === "admin" && (
            <>
              <NavLink to="/admin" className={linkClass} end>
                Admin
              </NavLink>
              <NavLink to="/admin/products" className={linkClass}>
                Products
              </NavLink>
              <NavLink to="/admin/stats" className={linkClass}>
                Stats
              </NavLink>
            </>
          )}
          <NavLink to="/cart" className={linkClass}>
            Cart
            {cartCount > 0 && (
              <span className="ml-1 rounded-full bg-brand-500 px-2 py-0.5 text-xs text-white">
                {cartCount}
              </span>
            )}
          </NavLink>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          {cartCount > 0 && (
            <span className="hidden text-slate-500 sm:inline">{formatINR(cartTotal)}</span>
          )}
          {!token ? (
            <>
              <Link to="/login" className="font-medium text-brand-700 hover:underline">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-brand-600 px-3 py-2 font-medium text-white hover:bg-brand-700"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <span className="max-w-[10rem] truncate text-slate-600" title={user?.email}>
                {user?.name ? `Hi, ${user.name}` : "Hi…"}
              </span>
              <button
                type="button"
                onClick={() => handleLogout()}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 hover:bg-slate-50"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
