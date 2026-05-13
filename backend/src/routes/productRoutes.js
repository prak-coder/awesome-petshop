import express from "express";
import { Product } from "../models/Product.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { uploadProductImage } from "../middleware/upload.js";
import { rupeesToPaise, paiseToRupees } from "../utils/money.js";
import { serializeProduct } from "../serializers/product.js";

const router = express.Router();

function parseProductBody(body, imagePath) {
  const name = body.name != null ? String(body.name).trim() : "";
  const description = body.description != null ? String(body.description) : "";
  const price = body.price != null ? Number(body.price) : NaN;
  const discountPercent =
    body.discountPercent != null ? Number(body.discountPercent) : 0;
  const stock = body.stock != null ? Number(body.stock) : NaN;
  const inStock =
    body.inStock === "true" ||
    body.inStock === true ||
    body.inStock === "1" ||
    body.inStock === 1;
  const category = body.category != null ? String(body.category).trim() : "General";
  const imageFromBody = body.imageUrl != null ? String(body.imageUrl).trim() : "";

  if (!name) throw Object.assign(new Error("Name required"), { status: 400 });
  if (!Number.isFinite(price) || price < 0) {
    throw Object.assign(new Error("Valid price (₹) required"), { status: 400 });
  }
  if (!Number.isFinite(stock) || stock < 0) {
    throw Object.assign(new Error("Valid stock required"), { status: 400 });
  }

  const image = imagePath || imageFromBody;
  if (!image) throw Object.assign(new Error("Image file or image URL required"), { status: 400 });

  return {
    name,
    description,
    image,
    priceInPaise: rupeesToPaise(price),
    discountPercent: Math.min(100, Math.max(0, discountPercent || 0)),
    stock: Math.floor(stock),
    inStock: Boolean(inStock),
    category: category || "General",
  };
}

router.get("/", async (req, res, next) => {
  try {
    const q = req.query.q ? String(req.query.q).trim() : "";
    const filter = { inStock: true, stock: { $gt: 0 } };
    if (q) {
      filter.$or = [
        { name: new RegExp(q, "i") },
        { description: new RegExp(q, "i") },
        { category: new RegExp(q, "i") },
      ];
    }
    const list = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ products: list.map((p) => serializeProduct(p, req)) });
  } catch (e) {
    next(e);
  }
});

router.get("/all", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const list = await Product.find().sort({ createdAt: -1 });
    res.json({ products: list.map((p) => serializeProduct(p, req)) });
  } catch (e) {
    next(e);
  }
});

router.post(
  "/",
  requireAuth,
  requireAdmin,
  uploadProductImage.single("imageFile"),
  async (req, res, next) => {
    try {
      const imagePath = req.file ? `/uploads/${req.file.filename}` : "";
      const payload = parseProductBody(req.body, imagePath);
      const product = await Product.create(payload);
      res.status(201).json({ product: serializeProduct(product, req) });
    } catch (e) {
      next(e);
    }
  }
);

router.patch(
  "/:id",
  requireAuth,
  requireAdmin,
  uploadProductImage.single("imageFile"),
  async (req, res, next) => {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ message: "Product not found" });

      const imagePath = req.file ? `/uploads/${req.file.filename}` : "";
      const body = { ...req.body };
      if (!imagePath && body.imageUrl === undefined) {
        body.imageUrl = product.image;
      }
      const merged = {
        name: body.name != null ? String(body.name).trim() : product.name,
        description:
          body.description != null ? String(body.description) : product.description,
        image: imagePath || (body.imageUrl != null ? String(body.imageUrl).trim() : product.image),
        priceInPaise:
          body.price != null ? rupeesToPaise(Number(body.price)) : product.priceInPaise,
        discountPercent:
          body.discountPercent != null
            ? Math.min(100, Math.max(0, Number(body.discountPercent)))
            : product.discountPercent,
        stock: body.stock != null ? Math.max(0, Math.floor(Number(body.stock))) : product.stock,
        inStock:
          body.inStock === undefined
            ? product.inStock
            : body.inStock === "true" ||
              body.inStock === true ||
              body.inStock === "1",
        category: body.category != null ? String(body.category).trim() : product.category,
      };

      if (!merged.name) return res.status(400).json({ message: "Name required" });
      if (!Number.isFinite(merged.priceInPaise) || merged.priceInPaise < 0) {
        return res.status(400).json({ message: "Valid price required" });
      }

      Object.assign(product, merged);
      await product.save();
      res.json({ product: serializeProduct(product, req) });
    } catch (e) {
      next(e);
    }
  }
);

router.delete("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const r = await Product.findByIdAndDelete(req.params.id);
    if (!r) return res.status(404).json({ message: "Product not found" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
