import { Product } from "../models/Product.js";
import { Address } from "../models/Address.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { verifyOtp, OtpError } from "./otpService.js";
import { estimateDeliveryForAddress, DeliveryError } from "./deliveryService.js";
import { createRazorpayOrder, verifyPaymentSignature } from "./razorpayService.js";

export class OrderError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "OrderError";
    this.statusCode = statusCode;
  }
}

// A sanity cap, not a researched business rule — just guards against a
// malformed or abusive request, the same spirit as Address's PIN-code check.
const MAX_ITEM_QUANTITY = 20;

/**
 * Pure: adds up item lines and the delivery fee. Unit-testable with plain
 * numbers, no DB — the interesting (and security-relevant) work is in
 * createOrder() looking up each item's *current* price, not in this sum.
 */
export function computeOrderTotals(items, deliveryFee) {
  const subtotal = items.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0);
  return { subtotal, total: Math.round((subtotal + deliveryFee) * 100) / 100 };
}

/**
 * Turns the client's cart (productId + quantity pairs only) into priced
 * order lines by re-reading each product from the database right now.
 * The client never gets to say what anything costs — if it did, editing
 * localStorage would let anyone check out for ₹1.
 */
async function buildOrderItems(cartItems) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new OrderError("Your cart is empty.");
  }

  const items = [];
  for (const entry of cartItems) {
    const quantity = Number(entry?.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) {
      throw new OrderError("Each item's quantity must be a whole number between 1 and 20.");
    }

    const product = await Product.findById(entry?.productId);
    if (!product || !product.active) {
      throw new OrderError(
        "One of the items in your cart is no longer available. Please review your cart."
      );
    }
    if (product.sellingPrice == null) {
      throw new OrderError(`"${product.title}" doesn't have a price set yet and can't be ordered.`);
    }

    items.push({
      product: product._id,
      title: product.title,
      brand: product.brand,
      sellingPrice: product.sellingPrice,
      quantity,
    });
  }
  return items;
}

function addressSnapshot(address) {
  return {
    label: address.label,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    lat: address.lat,
    lng: address.lng,
  };
}

/**
 * Places an order. Requires a *freshly entered* checkout OTP — "fresh"
 * because the code is checked here, right before the order (and, for UPI,
 * a real Razorpay order) is created, not at some earlier point in the
 * session. A logged-in session proves who's using the browser; this proves
 * the same person is still there right as money is about to move.
 */
export async function createOrder(userId, { addressId, paymentMethod, otpCode, items: cartItems }) {
  if (paymentMethod !== "cod" && paymentMethod !== "upi") {
    throw new OrderError('paymentMethod must be "cod" or "upi".');
  }

  const user = await User.findById(userId);
  if (!user || !user.active || !user.mobile || !user.mobileVerified) {
    throw new OrderError(
      "A verified mobile number is required before you can place an order.",
      403
    );
  }

  try {
    await verifyOtp({
      identifier: user.mobile,
      channel: "mobile",
      purpose: "checkout_payment",
      code: otpCode,
    });
  } catch (error) {
    if (error instanceof OtpError) throw new OrderError(error.message, error.statusCode);
    throw error;
  }

  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) throw new OrderError("Address not found.", 404);

  const items = await buildOrderItems(cartItems);

  let delivery;
  try {
    delivery = await estimateDeliveryForAddress(userId, addressId);
  } catch (error) {
    if (error instanceof DeliveryError) throw new OrderError(error.message, error.statusCode);
    throw error;
  }
  if (!delivery.withinServiceArea) {
    throw new OrderError("Sorry, this address is outside our delivery area.", 422);
  }

  const { subtotal, total } = computeOrderTotals(items, delivery.fee);

  const order = await Order.create({
    user: userId,
    items,
    address: addressSnapshot(address),
    subtotal,
    deliveryFee: delivery.fee,
    deliveryDistanceKm: delivery.distanceKm,
    total,
    paymentMethod,
    otpVerifiedAt: new Date(),
  });

  if (paymentMethod === "cod") {
    return { order, razorpay: null };
  }

  const razorpayOrderId = await createRazorpayOrder({
    amountRupees: total,
    receipt: `order_${order._id}`,
  });
  order.razorpay = { orderId: razorpayOrderId };
  await order.save();

  return {
    order,
    razorpay: { orderId: razorpayOrderId, keyId: process.env.RAZORPAY_KEY_ID, amountRupees: total },
  };
}

/**
 * Confirms a UPI payment really happened, by recomputing Razorpay's
 * signature ourselves (see razorpayService.verifyPaymentSignature) rather
 * than trusting the frontend's "payment succeeded" callback at face value.
 */
export async function verifyPayment(userId, orderId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new OrderError("Order not found.", 404);
  if (order.paymentMethod !== "upi") throw new OrderError("This order isn't a UPI order.");
  if (order.paymentStatus === "paid") return order;
  if (order.razorpay?.orderId !== razorpayOrderId) {
    throw new OrderError("This payment doesn't match this order.", 400);
  }

  const valid = verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!valid) {
    order.paymentStatus = "failed";
    await order.save();
    throw new OrderError("Payment verification failed. Please try again.", 400);
  }

  order.paymentStatus = "paid";
  order.razorpay.paymentId = razorpayPaymentId;
  order.razorpay.signature = razorpaySignature;
  await order.save();
  return order;
}

/** Lets a shopper reopen the payment widget for a UPI order stuck pending. */
export async function retryPayment(userId, orderId) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new OrderError("Order not found.", 404);
  if (order.paymentMethod !== "upi") throw new OrderError("This order isn't a UPI order.");
  if (order.paymentStatus === "paid") throw new OrderError("This order is already paid.");

  const razorpayOrderId = await createRazorpayOrder({
    amountRupees: order.total,
    receipt: `retry_${order._id}`,
  });
  order.razorpay = { orderId: razorpayOrderId };
  order.paymentStatus = "pending";
  await order.save();

  return {
    order,
    razorpay: { orderId: razorpayOrderId, keyId: process.env.RAZORPAY_KEY_ID, amountRupees: order.total },
  };
}

export async function listOrders(userId) {
  return Order.find({ user: userId }).sort({ createdAt: -1 });
}

export async function getOrder(userId, orderId) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new OrderError("Order not found.", 404);
  return order;
}
