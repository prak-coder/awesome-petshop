import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, removeLine, setQuantity } from "../store/cartSlice";
import { formatINR, lineTotal } from "../utils/format";

export function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((s) => s.cart.items);
  const token = useSelector((s) => s.auth.token);
  const grand = items.reduce((s, i) => s + lineTotal(i), 0);

  function handleCheckout() {
    if (!items.length) return;
    if (!token) {
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }
    navigate("/checkout");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-slate-900">Your cart</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-slate-600">
          Your cart is empty.{" "}
          <Link to="/" className="font-medium text-brand-700 hover:underline">
            Browse products
          </Link>
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-4 p-4">
              <img
                src={item.image}
                alt=""
                className="h-20 w-20 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900">{item.name}</p>
                <p className="text-sm text-slate-500">{formatINR(lineTotal(item))} total</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="text-sm text-slate-600" htmlFor={`qty-${item.productId}`}>
                    Qty
                  </label>
                  <input
                    id={`qty-${item.productId}`}
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) =>
                      dispatch(
                        setQuantity({
                          productId: item.productId,
                          quantity: e.target.value,
                        })
                      )
                    }
                    className="w-20 rounded border border-slate-200 px-2 py-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => dispatch(removeLine(item.productId))}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {items.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">Total (incl. discounts)</p>
            <p className="font-display text-2xl font-bold text-slate-900">{formatINR(grand)}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
            >
              Clear cart
            </button>
            <button
              type="button"
              onClick={() => handleCheckout()}
              className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Pay with UPI QR
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
