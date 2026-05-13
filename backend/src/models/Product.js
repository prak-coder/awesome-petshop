import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, required: true },
    priceInPaise: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    stock: { type: Number, required: true, min: 0 },
    inStock: { type: Boolean, default: true },
    soldCount: { type: Number, default: 0, min: 0 },
    category: { type: String, default: "General" },
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
