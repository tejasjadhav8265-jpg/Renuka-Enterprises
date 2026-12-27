import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { fetchAdminOrdersRequest, updateOrderStatusRequest } from "../../services/adminApi.js";
import { formatPrice } from "../../utils/format.js";

const ORDER_STATUSES = ["placed", "confirmed", "out_for_delivery", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "failed"];

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [error, setError] = useState("");

  function load(status) {
    fetchAdminOrdersRequest({ orderStatus: status || undefined }, token)
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (token) load(filterStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, filterStatus]);

  async function handleStatusChange(order, field, value) {
    setError("");
    try {
      await updateOrderStatusRequest(order._id, { [field]: value }, token);
      load(filterStatus);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      {error && <p className="admin-section__error">{error}</p>}

      <div className="admin-toolbar">
        <label>
          Filter by status:{" "}
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Order status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>
                  #{order._id.slice(-6)}
                  <br />
                  <span style={{ color: "var(--color-text-muted)" }}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </td>
                <td>
                  {order.user?.name}
                  <br />
                  <span style={{ color: "var(--color-text-muted)" }}>{order.user?.mobile || order.user?.email}</span>
                </td>
                <td>{formatPrice(order.total)}</td>
                <td>
                  {order.paymentMethod.toUpperCase()}
                  <br />
                  <select
                    value={order.paymentStatus}
                    onChange={(e) => handleStatusChange(order, "paymentStatus", e.target.value)}
                  >
                    {PAYMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(order, "orderStatus", e.target.value)}
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p>No orders yet.</p>}
      </div>
    </section>
  );
}
