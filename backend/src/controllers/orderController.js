import * as orderService from "../services/orderService.js";
import { OrderError } from "../services/orderService.js";
import { PaymentError } from "../services/razorpayService.js";
import { recordAuditLog } from "../services/auditLogService.js";

function handleOrderError(res, error) {
  if (error instanceof OrderError || error instanceof PaymentError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

export async function createOrderHandler(req, res) {
  try {
    const { order, razorpay } = await orderService.createOrder(req.user.sub, req.body);
    res.status(201).json({ order, razorpay });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function verifyPaymentHandler(req, res) {
  try {
    const order = await orderService.verifyPayment(req.user.sub, req.params.id, req.body);
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function retryPaymentHandler(req, res) {
  try {
    const { order, razorpay } = await orderService.retryPayment(req.user.sub, req.params.id);
    res.status(200).json({ order, razorpay });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function listOrdersHandler(req, res) {
  try {
    const orders = await orderService.listOrders(req.user.sub);
    res.status(200).json({ orders });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function getOrderHandler(req, res) {
  try {
    const order = await orderService.getOrder(req.user.sub, req.params.id);
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function listAllOrdersHandler(req, res) {
  try {
    const { orderStatus, paymentMethod } = req.query;
    const orders = await orderService.listAllOrders({ orderStatus, paymentMethod });
    res.status(200).json({ orders });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function getOrderForAdminHandler(req, res) {
  try {
    const order = await orderService.getOrderForAdmin(req.params.id);
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function updateOrderStatusHandler(req, res) {
  try {
    const { orderStatus, paymentStatus } = req.body || {};
    const order = await orderService.updateOrderStatus(req.params.id, { orderStatus, paymentStatus });
    await recordAuditLog({
      actor: req.user.sub,
      action: "order.status_updated",
      targetType: "Order",
      targetId: order._id,
      details: { orderStatus, paymentStatus },
    });
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function assignOrderHandler(req, res) {
  try {
    const order = await orderService.assignOrder(req.params.id, req.body?.deliveryUserId || null);
    await recordAuditLog({
      actor: req.user.sub,
      action: "order.assigned",
      targetType: "Order",
      targetId: order._id,
      details: { assignedTo: order.assignedTo },
    });
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function scheduleInstallationHandler(req, res) {
  try {
    const { scheduledFor, notes } = req.body || {};
    const order = await orderService.scheduleInstallation(req.params.id, { scheduledFor, notes });
    await recordAuditLog({
      actor: req.user.sub,
      action: "order.installation_scheduled",
      targetType: "Order",
      targetId: order._id,
      details: { scheduledFor, notes },
    });
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function completeInstallationHandler(req, res) {
  try {
    const order = await orderService.completeInstallation(req.params.id);
    await recordAuditLog({
      actor: req.user.sub,
      action: "order.installation_completed",
      targetType: "Order",
      targetId: order._id,
      details: {},
    });
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function listOrdersForDeliveryHandler(req, res) {
  try {
    const orders = await orderService.listOrdersForDelivery(req.user.sub);
    res.status(200).json({ orders });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function updateDeliveryOrderStatusHandler(req, res) {
  try {
    const { orderStatus, paymentStatus } = req.body || {};
    const order = await orderService.updateDeliveryOrderStatus(req.user.sub, req.params.id, {
      orderStatus,
      paymentStatus,
    });
    await recordAuditLog({
      actor: req.user.sub,
      action: "order.status_updated_by_delivery",
      targetType: "Order",
      targetId: order._id,
      details: { orderStatus, paymentStatus },
    });
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}

export async function completeInstallationAsDeliveryHandler(req, res) {
  try {
    const order = await orderService.completeInstallationAsDelivery(req.user.sub, req.params.id);
    await recordAuditLog({
      actor: req.user.sub,
      action: "order.installation_completed",
      targetType: "Order",
      targetId: order._id,
      details: {},
    });
    res.status(200).json({ order });
  } catch (error) {
    handleOrderError(res, error);
  }
}
