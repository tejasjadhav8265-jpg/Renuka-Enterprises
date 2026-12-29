import { Product } from "../models/Product.js";
import { Address } from "../models/Address.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { verifyOtp, OtpError } from "./otpService.js";
import { estimateDeliveryForAddress, DeliveryError } from "./deliveryService.js";
import { createRazorpayOrder, verifyPaymentSignature } from "./razorpayService.js";
import {
  notifyOrderConfirmed,
  notifyOrderStatusChanged,
  notifyInstallationScheduled,
  notifyOrderAssigned,
} from "./notifications/notifyEvents.js";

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
 * Pure: null means stock isn't tracked for this product, so it's always
 * treated as available (the default, and what every product seeded before
 * Phase 9 has — see Product.js's stockQuantity comment).
 */
export function hasEnoughStock(stockQuantity, requestedQuantity) {
  return stockQuantity == null || stockQuantity >= requestedQuantity;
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
    if (!hasEnoughStock(product.stockQuantity, quantity)) {
      throw new OrderError(
        `Only ${product.stockQuantity} of "${product.title}" ${product.stockQuantity === 1 ? "is" : "are"} in stock.`
      );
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
    // COD has no payment step to wait on — this order is confirmed right
    // now. A UPI order isn't confirmed yet (it might still fail to pay),
    // so its "order confirmed" notification fires from verifyPayment()
    // instead, once payment is actually verified.
    await notifyOrderConfirmed(user, order);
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

  const user = await User.findById(userId);
  await notifyOrderConfirmed(user, order);

  return order;
}

/**
 * The webhook counterpart to verifyPayment() above — confirms a payment
 * server-to-server, from Razorpay itself, independent of whether the
 * customer's own browser ever called verifyPayment() (e.g. they closed the
 * tab right after paying, or lost network before the callback fired).
 *
 * No userId to scope by here — a webhook call isn't tied to a logged-in
 * session, so trust comes entirely from the signature already verified in
 * webhookController.js before this function is ever called, not from an
 * ownership check on the query.
 *
 * Idempotent: safe to call more than once for the same payment. Razorpay
 * retries a webhook delivery that doesn't get a 200 response, and can
 * occasionally redeliver one that already succeeded — if the order is
 * already marked paid (most calls will be: the fast client-side path
 * usually wins the race), this is a no-op that still returns 200.
 */
export async function confirmPaymentFromWebhook({ razorpayOrderId, razorpayPaymentId }) {
  const order = await Order.findOne({ "razorpay.orderId": razorpayOrderId });
  if (!order) return null; // no matching order — e.g. a stale or unrelated test event
  if (order.paymentStatus === "paid") return order;

  order.paymentStatus = "paid";
  order.razorpay.paymentId = razorpayPaymentId;
  await order.save();

  const user = await User.findById(order.user);
  if (user) await notifyOrderConfirmed(user, order);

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

const ORDER_STATUSES = ["placed", "confirmed", "out_for_delivery", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "failed"];

// .lean() returns exactly what's stored in MongoDB, with none of Mongoose's
// usual "fill in schema defaults for a missing field" behavior — so any
// order placed before Phase 10 (which has no `installation` key at all in
// the database) would come back with `installation: undefined` from a
// .lean() query, crashing the frontend's `order.installation.status`. Every
// *non*-lean read (getOrder, getOrderForAdmin, etc.) doesn't need this,
// since Mongoose does apply nested defaults when hydrating a full document.
function withInstallationDefault(order) {
  if (!order.installation) {
    order.installation = { status: "not_scheduled", scheduledFor: null, notes: "" };
  }
  return order;
}

/** Admin view — every customer's orders, not scoped to one user. */
export async function listAllOrders({ orderStatus, paymentMethod, limit = 50 } = {}) {
  const filter = {};
  if (orderStatus) filter.orderStatus = orderStatus;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(limit, 200))
    .populate("user", "name email mobile")
    .populate("assignedTo", "name mobile")
    .lean();
  return orders.map(withInstallationDefault);
}

export async function getOrderForAdmin(orderId) {
  const order = await Order.findById(orderId)
    .populate("user", "name email mobile")
    .populate("assignedTo", "name mobile");
  if (!order) throw new OrderError("Order not found.", 404);
  return order;
}

// Only these two mid-flight statuses get a customer notification —
// "confirmed" already has its own message (notifyOrderConfirmed, fired at
// creation/payment time), and "cancelled" isn't wired up yet (see this
// phase's LEARNING_JOURNAL entry for why).
const NOTIFIABLE_ORDER_STATUSES = ["out_for_delivery", "delivered"];

async function notifyIfStatusNotable(order, orderStatus) {
  if (!NOTIFIABLE_ORDER_STATUSES.includes(orderStatus)) return;
  const user = await User.findById(order.user);
  await notifyOrderStatusChanged(user, order);
}

/**
 * Admin-only: moves an order through its lifecycle, and/or marks a COD
 * order as collected. No state-machine checks (e.g. "can't go back to
 * placed") — this is an internal tool for the trusted business owner, who
 * can correct a mistake by just picking a different status.
 */
export async function updateOrderStatus(orderId, { orderStatus, paymentStatus } = {}) {
  if (orderStatus !== undefined && !ORDER_STATUSES.includes(orderStatus)) {
    throw new OrderError(`orderStatus must be one of: ${ORDER_STATUSES.join(", ")}.`);
  }
  if (paymentStatus !== undefined && !PAYMENT_STATUSES.includes(paymentStatus)) {
    throw new OrderError(`paymentStatus must be one of: ${PAYMENT_STATUSES.join(", ")}.`);
  }

  const order = await Order.findById(orderId);
  if (!order) throw new OrderError("Order not found.", 404);

  if (orderStatus !== undefined) order.orderStatus = orderStatus;
  if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
  await order.save();

  if (orderStatus !== undefined) await notifyIfStatusNotable(order, orderStatus);

  return order;
}

/** Admin-only: assigns (or unassigns, with deliveryUserId null) an order to a delivery-staff account. */
export async function assignOrder(orderId, deliveryUserId) {
  const order = await Order.findById(orderId);
  if (!order) throw new OrderError("Order not found.", 404);

  let staff = null;
  if (deliveryUserId) {
    staff = await User.findOne({ _id: deliveryUserId, role: "delivery" });
    if (!staff) throw new OrderError("That account isn't a delivery-staff account.", 422);
  }

  order.assignedTo = deliveryUserId || null;
  await order.save();

  // Only notify on a real assignment, not on unassigning (deliveryUserId null).
  if (staff) await notifyOrderAssigned(staff, order);

  return order;
}

/** Admin-only: sets or reschedules an installation visit. */
export async function scheduleInstallation(orderId, { scheduledFor, notes } = {}) {
  const order = await Order.findById(orderId);
  if (!order) throw new OrderError("Order not found.", 404);

  const date = new Date(scheduledFor);
  if (!scheduledFor || Number.isNaN(date.getTime())) {
    throw new OrderError("A valid installation date/time is required.");
  }

  order.installation.status = "scheduled";
  order.installation.scheduledFor = date;
  if (notes !== undefined) order.installation.notes = notes;
  await order.save();

  const user = await User.findById(order.user);
  await notifyInstallationScheduled(user, order);

  return order;
}

async function finishInstallation(order) {
  if (order.installation.status !== "scheduled") {
    throw new OrderError("Installation must be scheduled before it can be marked completed.");
  }
  order.installation.status = "completed";
  await order.save();
  return order;
}

export async function completeInstallation(orderId) {
  const order = await Order.findById(orderId);
  if (!order) throw new OrderError("Order not found.", 404);
  return finishInstallation(order);
}

export async function completeInstallationAsDelivery(userId, orderId) {
  const order = await Order.findOne({ _id: orderId, assignedTo: userId });
  if (!order) throw new OrderError("Order not found, or it isn't assigned to you.", 404);
  return finishInstallation(order);
}

const DELIVERY_ALLOWED_ORDER_STATUSES = ["out_for_delivery", "delivered"];

/**
 * Pure: delivery staff get a narrower set of moves than admin — they can
 * move an order forward and collect COD cash, but can't cancel an order,
 * reopen a delivered one, or touch a UPI payment's status (that's governed
 * only by Razorpay's own signature verification, never a manual edit).
 */
export function validateDeliveryUpdate({ orderStatus, paymentStatus, paymentMethod }) {
  if (orderStatus !== undefined && !DELIVERY_ALLOWED_ORDER_STATUSES.includes(orderStatus)) {
    return {
      valid: false,
      reason: `Delivery staff can only set orderStatus to: ${DELIVERY_ALLOWED_ORDER_STATUSES.join(", ")}.`,
    };
  }
  if (paymentStatus !== undefined) {
    if (paymentStatus !== "paid") {
      return { valid: false, reason: 'Delivery staff can only mark paymentStatus "paid" (collecting COD cash).' };
    }
    if (paymentMethod !== "cod") {
      return { valid: false, reason: "Only Cash on Delivery orders' payment status can be updated this way." };
    }
  }
  return { valid: true };
}

export async function listOrdersForDelivery(userId) {
  const orders = await Order.find({ assignedTo: userId }).sort({ createdAt: -1 }).lean();
  return orders.map(withInstallationDefault);
}

export async function updateDeliveryOrderStatus(userId, orderId, { orderStatus, paymentStatus } = {}) {
  const order = await Order.findOne({ _id: orderId, assignedTo: userId });
  if (!order) throw new OrderError("Order not found, or it isn't assigned to you.", 404);

  const check = validateDeliveryUpdate({ orderStatus, paymentStatus, paymentMethod: order.paymentMethod });
  if (!check.valid) throw new OrderError(check.reason);

  if (orderStatus !== undefined) order.orderStatus = orderStatus;
  if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
  await order.save();

  if (orderStatus !== undefined) await notifyIfStatusNotable(order, orderStatus);

  return order;
}
