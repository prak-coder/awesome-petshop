import { paiseToRupees } from "../utils/money.js";

export function serializeProduct(doc, req) {
  const o = doc.toObject ? doc.toObject() : doc;
  const base =
    req.protocol && req.get("host")
      ? `${req.protocol}://${req.get("host")}`
      : "";
  let image = o.image;
  if (image && !/^https?:\/\//i.test(image)) {
    image = `${base}${image.startsWith("/") ? "" : "/"}${image}`;
  }
  return {
    id: o._id,
    name: o.name,
    description: o.description,
    image,
    price: paiseToRupees(o.priceInPaise),
    discountPercent: o.discountPercent,
    stock: o.stock,
    inStock: o.inStock,
    soldCount: o.soldCount,
    category: o.category,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}
