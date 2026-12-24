import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getOrderRequest, retryPaymentRequest } from "../services/orderApi.js";
import { loadRazorpayScript } from "../utils/loadRazorpay.js";
import { business } from "../config/business.js";
import { formatPrice } from "../utils/format.js";
import "./OrderDetail.css";

const PAYMENT_STATUS_LABEL = {
  pending: "Payment pending",
  paid: "Paid",
  failed: "Payment failed",
};

export default function OrderDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);

  function load() {
    getOrderRequest(id, token)
      .then(({ order }) => setOrder(order))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (!token) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, token]);

  if (!user) return <Navigate to="/login" replace />;

  async function handleRetryPayment() {
    setRetrying(true);
    setError("");
    try {
      const { order: refreshedOrder, razorpay } = await retryPaymentRequest(id, token);
      setOrder(refreshedOrder);
      await loadRazorpayScript();
      const razorpayCheckout = new window.Razorpay({
        key: razorpay.keyId,
        amount: Math.round(razorpay.amountRupees * 100),
        currency: "INR",
        order_id: razorpay.orderId,
        name: business.name,
        description: "Order payment",
        handler: () => load(),
        modal: { ondismiss: () => setRetrying(false) },
      });
      razorpayCheckout.open();
    } catch (err) {
      setError(err.message);
      setRetrying(false);
    }
  }

  if (error) {
    return (
      <div className="container order-detail-page">
        <h1>Order</h1>
        <p className="order-detail-page__error">{error}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container order-detail-page">
        <h1>Order</h1>
        <p>Loading…</p>
      </div>
    );
  }

  const needsPaymentRetry = order.paymentMethod === "upi" && order.paymentStatus !== "paid";

  return (
    <div className="container order-detail-page">
      <h1>Order confirmed</h1>
      <p className="order-detail-page__id">Order #{order._id.slice(-8).toUpperCase()}</p>

      <section className="order-detail-page__section">
        <h2>Items</h2>
        <ul className="order-detail-page__items">
          {order.items.map((item) => (
            <li key={item.product}>
              <span>
                {item.title} &times; {item.quantity}
              </span>
              <span>{formatPrice(item.sellingPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="order-detail-page__totals">
          <div>
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div>
            <span>Delivery</span>
            <span>{formatPrice(order.deliveryFee)}</span>
          </div>
          <div className="order-detail-page__grand-total">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </section>

      <section className="order-detail-page__section">
        <h2>Delivery address</h2>
        <p>
          {order.address.line1}
          {order.address.line2 ? `, ${order.address.line2}` : ""}
        </p>
        <p>
          {order.address.city}, {order.address.state} {order.address.pincode}
        </p>
      </section>

      <section className="order-detail-page__section">
        <h2>Payment</h2>
        <p>
          {order.paymentMethod === "cod" ? "Cash on Delivery" : "UPI"} &middot;{" "}
          <span className={`order-detail-page__status order-detail-page__status--${order.paymentStatus}`}>
            {PAYMENT_STATUS_LABEL[order.paymentStatus]}
          </span>
        </p>
        {needsPaymentRetry && (
          <button type="button" onClick={handleRetryPayment} disabled={retrying}>
            {retrying ? "Opening payment…" : "Complete payment"}
          </button>
        )}
      </section>

      <Link to="/orders">View all orders</Link>
    </div>
  );
}
