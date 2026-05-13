import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useMutation } from "@tanstack/react-query";
import { clearCart } from "../store/cartSlice";
import { apiFetch } from "../api/client";
import { formatINR, lineTotal } from "../utils/format";

function buildQrUrl(payload) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(payload)}`;
}

export function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((s) => s.cart.items);
  const grand = items.reduce((s, i) => s + lineTotal(i), 0);
  const [orderMeta, setOrderMeta] = useState(null);

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const body = {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      };
      return apiFetch("/api/orders/checkout", { method: "POST", body: JSON.stringify(body) });
    },
    onSuccess: (data) => {
      setOrderMeta(data);
    },
  });

  const confirmMutation = useMutation({
    mutationFn: async (orderId) => {
      return apiFetch(`/api/orders/${orderId}/confirm-payment`, {
        method: "POST",
        body: JSON.stringify({ note: "UPI payment (demo flow)" }),
      });
    },
    onSuccess: () => {
      dispatch(clearCart());
      navigate("/", { replace: true });
    },
  });

  if (!items.length && !orderMeta) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-slate-600">Your cart is empty.</p>
        <Link to="/" className="mt-4 inline-block font-medium text-brand-700 hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="font-display text-2xl font-bold text-slate-900">UPI payment</h1>
      <p className="mt-2 text-sm text-slate-600">
        Scan the QR code with any UPI app (PhonePe, Google Pay, Paytm, etc.). Amount is in Indian
        Rupees.
      </p>

      {!orderMeta ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-lg font-semibold text-slate-900">Pay {formatINR(grand)}</p>
          <button
            type="button"
            disabled={checkoutMutation.isPending}
            onClick={() => checkoutMutation.mutate()}
            className="mt-4 w-full rounded-lg bg-brand-600 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {checkoutMutation.isPending ? "Creating order…" : "Generate payment QR"}
          </button>
          {checkoutMutation.isError && (
            <p className="mt-3 text-sm text-red-600">{checkoutMutation.error.message}</p>
          )}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-600">Order #{String(orderMeta.order.id).slice(-6)}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{formatINR(orderMeta.order.total)}</p>
          <div className="mt-6 flex justify-center">
            <img
              src={buildQrUrl(orderMeta.upiQrPayload)}
              alt="UPI QR code"
              className="rounded-xl border border-slate-200 bg-white p-2"
              width={240}
              height={240}
            />
          </div>
          <p className="mt-4 text-xs text-slate-500 break-all">{orderMeta.upiQrPayload}</p>
          <button
            type="button"
            disabled={confirmMutation.isPending}
            onClick={() => confirmMutation.mutate(orderMeta.order.id)}
            className="mt-6 w-full rounded-lg border border-brand-600 py-3 font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-60"
          >
            {confirmMutation.isPending ? "Saving…" : "I have completed the payment"}
          </button>
          {confirmMutation.isError && (
            <p className="mt-3 text-sm text-red-600">{confirmMutation.error.message}</p>
          )}
          <p className="mt-2 text-xs text-slate-400">
            Demo: confirming marks the order paid and clears your cart. In production you would verify
            payment on the server.
          </p>
        </div>
      )}
    </div>
  );
}
