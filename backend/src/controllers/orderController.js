import * as orderService from "../services/orderService.js";
import { OrderError } from "../services/orderService.js";
import { PaymentError } from "../services/razorpayService.js";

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
