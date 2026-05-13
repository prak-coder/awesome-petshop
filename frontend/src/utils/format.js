export function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

export function effectiveUnitPrice(price, discountPercent) {
  const p = Number(price) || 0;
  const d = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  return p * (1 - d / 100);
}

export function lineTotal(item) {
  return effectiveUnitPrice(item.price, item.discountPercent) * item.quantity;
}
