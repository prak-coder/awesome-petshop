import express from "express";
import mongoose from "mongoose";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { requireAuth } from "../middleware/auth.js";
import { paiseToRupees } from "../utils/money.js";

const router = express.Router();

function lineTotalPaise(unitPriceInPaise, discountPercent, qty) {
  const factor = 1 - Math.min(100, Math.max(0, discountPercent)) / 100;
  return Math.round(unitPriceInPaise * factor * qty);
}

router.post("/checkout", requireAuth, async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { items } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart items required" });
    }

    const orderItems = [];
    let totalInPaise = 0;

    for (const line of items) {
      const productId = line.productId;
      const quantity = Math.floor(Number(line.quantity));
      if (!productId || !Number.isFinite(quantity) || quantity < 1) {
        throw Object.assign(new Error("Invalid line item"), { status: 400 });
      }

      const product = await Product.findById(productId).session(session);
      if (!product || !product.inStock || product.stock < quantity) {
        throw Object.assign(
          new Error(`Insufficient stock for ${product?.name || "product"}`),
          { status: 400 }
        );
      }

      const unit = product.priceInPaise;
      const disc = product.discountPercent;
      const lineTotal = lineTotalPaise(unit, disc, quantity);
      totalInPaise += lineTotal;

      orderItems.push({
        productId: product._id,
        name: product.name,
        quantity,
        unitPriceInPaise: unit,
        discountPercent: disc,
      });

      product.stock -= quantity;
      product.soldCount += quantity;
      if (product.stock <= 0) {
        product.stock = 0;
        product.inStock = false;
      }
      await product.save({ session });
    }

    const order = await Order.create(
      [
        {
          userId: req.user._id,
          items: orderItems,
          totalInPaise,
          status: "pending_payment",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    const o = order[0];
    const upi = process.env.MERCHANT_UPI_ID || "merchant@upi";
    const amount = paiseToRupees(totalInPaise).toFixed(2);
    const upiString = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(
      "Awesome Pet Shop"
    )}&am=${encodeURIComponent(amount)}&cu=INR`;

    res.status(201).json({
      order: {
        id: o._id,
        total: paiseToRupees(o.totalInPaise),
        totalInPaise: o.totalInPaise,
        status: o.status,
        items: o.items,
        createdAt: o.createdAt,
      },
      upiQrPayload: upiString,
    });
  } catch (e) {
    await session.abortTransaction();
    next(e);
  } finally {
    session.endSession();
  }
});

router.post("/:id/confirm-payment", requireAuth, async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status !== "pending_payment") {
      return res.status(400).json({ message: "Order cannot be paid" });
    }
    order.status = "paid";
    order.paymentNote = String(req.body?.note || "Marked paid by customer (demo)");
    await order.save();
    res.json({ order: { id: order._id, status: order.status, total: paiseToRupees(order.totalInPaise) } });
  } catch (e) {
    next(e);
  }
});

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const list = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({
      orders: list.map((o) => ({
        id: o._id,
        total: paiseToRupees(o.totalInPaise),
        status: o.status,
        items: o.items,
        createdAt: o.createdAt,
      })),
    });
  } catch (e) {
    next(e);
  }
});

export default router;
