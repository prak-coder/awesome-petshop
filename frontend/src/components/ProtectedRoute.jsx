import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export function ProtectedRoute({ children, adminOnly }) {
  const { token, user } = useSelector((s) => s.auth);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (adminOnly && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center text-slate-500" aria-busy="true">
        Loading your session…
      </div>
    );
  }
  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return children;
}
