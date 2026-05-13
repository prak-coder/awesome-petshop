import express from "express";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { paiseToRupees } from "../utils/money.js";
import { serializeProduct } from "../serializers/product.js";

const router = express.Router();
const LOW_STOCK_THRESHOLD = 5;

router.use(requireAuth, requireAdmin);

router.get("/stats", async (req, res, next) => {
  try {
    const lowStock = await Product.find({ stock: { $lte: LOW_STOCK_THRESHOLD } })
      .sort({ stock: 1 })
      .limit(20);

    const bestSellers = await Product.find({ soldCount: { $gt: 0 } })
      .sort({ soldCount: -1 })
      .limit(10);

    const categoryAgg = await Product.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 }, totalSold: { $sum: "$soldCount" } } },
      { $sort: { count: -1 } },
    ]);

    const paidOrders = await Order.find({ status: "paid" });
    const revenuePaise = paidOrders.reduce((s, o) => s + o.totalInPaise, 0);
    const orderCount = paidOrders.length;

    const pendingOrders = await Order.countDocuments({ status: "pending_payment" });

    res.json({
      lowStockThreshold: LOW_STOCK_THRESHOLD,
      lowStockProducts: lowStock.map((p) => serializeProduct(p, req)),
      bestSellers: bestSellers.map((p) => serializeProduct(p, req)),
      categoryBreakdown: categoryAgg.map((c) => ({
        category: c._id || "Uncategorised",
        productCount: c.count,
        unitsSold: c.totalSold,
      })),
      revenueRupees: paiseToRupees(revenuePaise),
      paidOrdersCount: orderCount,
      pendingOrdersCount: pendingOrders,
    });
  } catch (e) {
    next(e);
  }
});

export default router;
