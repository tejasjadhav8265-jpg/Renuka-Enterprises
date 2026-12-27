import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  fetchAssignedOrdersRequest,
  updateAssignedOrderStatusRequest,
  completeInstallationAsDeliveryRequest,
} from "../../services/deliveryStaffApi.js";
import { formatPrice } from "../../utils/format.js";
import "../admin/Admin.css"; // reuses .admin-badge's status-color classes
import "./Delivery.css";

/**
 * Same split as AdminLayout: this role check is UX only (hiding the page
 * from people who shouldn't see it). The real access control is server-side
 * — every /api/orders/delivery* endpoint independently re-checks
 * requireRole("delivery") and that the order is actually assigned to you.
 */
export default function DeliveryDashboard() {
  const { user, token, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  function load() {
    fetchAssignedOrdersRequest(token)
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (token && user?.role === "delivery") load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "delivery") {
    return (
      <div className="delivery-page delivery-page--denied">
        <h1>Delivery dashboard</h1>
        <p>This area is for delivery staff only.</p>
      </div>
    );
  }

  async function handleStatusChange(order, orderStatus) {
    setError("");
    try {
      await updateAssignedOrderStatusRequest(order._id, { orderStatus }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCollectCod(order) {
    setError("");
    try {
      await updateAssignedOrderStatusRequest(order._id, { paymentStatus: "paid" }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCompleteInstallation(order) {
    setError("");
    try {
      await completeInstallationAsDeliveryRequest(order._id, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="delivery-page">
      <h1>My deliveries</h1>
      {error && <p className="delivery-page__error">{error}</p>}

      {orders.length === 0 && <p>No orders assigned to you right now.</p>}

      <div className="delivery-list">
        {orders.map((order) => (
          <div key={order._id} className="delivery-card">
            <div className="delivery-card__header">
              <strong>#{order._id.slice(-6)}</strong>
              <span className={`admin-badge admin-badge--${order.orderStatus}`}>
                {order.orderStatus.replace(/_/g, " ")}
              </span>
            </div>

            <p className="delivery-card__address">
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ""}, {order.address.city},{" "}
              {order.address.state} {order.address.pincode}
            </p>

            <ul className="delivery-card__items">
              {order.items.map((item, i) => (
                <li key={i}>
                  {item.title} × {item.quantity}
                </li>
              ))}
            </ul>

            <p className="delivery-card__total">Total: {formatPrice(order.total)}</p>

            <p className="delivery-card__payment">
              {order.paymentMethod.toUpperCase()} —{" "}
              <span className={`admin-badge admin-badge--${order.paymentStatus}`}>{order.paymentStatus}</span>
            </p>

            {order.installation.status !== "not_scheduled" && (
              <p className="delivery-card__installation">
                Installation:{" "}
                <span className={`admin-badge admin-badge--${order.installation.status}`}>
                  {order.installation.status}
                </span>
                {order.installation.scheduledFor && (
                  <> — {new Date(order.installation.scheduledFor).toLocaleString()}</>
                )}
                {order.installation.notes && <> ({order.installation.notes})</>}
              </p>
            )}

            <div className="delivery-card__actions">
              {order.orderStatus !== "out_for_delivery" && order.orderStatus !== "delivered" && (
                <button type="button" onClick={() => handleStatusChange(order, "out_for_delivery")}>
                  Mark out for delivery
                </button>
              )}
              {order.orderStatus !== "delivered" && (
                <button type="button" onClick={() => handleStatusChange(order, "delivered")}>
                  Mark delivered
                </button>
              )}
              {order.paymentMethod === "cod" && order.paymentStatus === "pending" && (
                <button type="button" onClick={() => handleCollectCod(order)}>
                  Collect ₹{order.total} (COD)
                </button>
              )}
              {order.installation.status === "scheduled" && (
                <button type="button" onClick={() => handleCompleteInstallation(order)}>
                  Mark installation completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
