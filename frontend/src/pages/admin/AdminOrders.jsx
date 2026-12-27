import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  fetchAdminOrdersRequest,
  updateOrderStatusRequest,
  assignOrderRequest,
  scheduleInstallationRequest,
  completeInstallationRequest,
  fetchDeliveryStaffRequest,
} from "../../services/adminApi.js";
import { formatPrice } from "../../utils/format.js";

const ORDER_STATUSES = ["placed", "confirmed", "out_for_delivery", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "failed"];

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [staff, setStaff] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [error, setError] = useState("");
  // Keyed by order id — the date/time being typed for that order's
  // installation, before "Schedule" is clicked.
  const [installationDrafts, setInstallationDrafts] = useState({});

  function load(status) {
    fetchAdminOrdersRequest({ orderStatus: status || undefined }, token)
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (!token) return;
    load(filterStatus);
    fetchDeliveryStaffRequest(token)
      .then(({ staff }) => setStaff(staff))
      .catch((err) => setError(err.message));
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

  async function handleAssign(order, deliveryUserId) {
    setError("");
    try {
      await assignOrderRequest(order._id, deliveryUserId || null, token);
      load(filterStatus);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleScheduleInstallation(order) {
    setError("");
    const scheduledFor = installationDrafts[order._id];
    if (!scheduledFor) {
      setError("Pick a date/time before scheduling installation.");
      return;
    }
    try {
      await scheduleInstallationRequest(order._id, { scheduledFor }, token);
      load(filterStatus);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCompleteInstallation(order) {
    setError("");
    try {
      await completeInstallationRequest(order._id, token);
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
                {status.replace(/_/g, " ")}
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
              <th>Assigned to</th>
              <th>Installation</th>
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
                        {status.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select value={order.assignedTo?._id || ""} onChange={(e) => handleAssign(order, e.target.value)}>
                    <option value="">Unassigned</option>
                    {staff.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <span className={`admin-badge admin-badge--${order.installation.status}`}>
                    {order.installation.status.replace(/_/g, " ")}
                  </span>
                  {order.installation.scheduledFor && (
                    <div style={{ color: "var(--color-text-muted)" }}>
                      {new Date(order.installation.scheduledFor).toLocaleString()}
                    </div>
                  )}
                  <br />
                  {order.installation.status !== "completed" && (
                    <>
                      <input
                        type="datetime-local"
                        onChange={(e) =>
                          setInstallationDrafts((prev) => ({ ...prev, [order._id]: e.target.value }))
                        }
                      />
                      <button type="button" onClick={() => handleScheduleInstallation(order)}>
                        Schedule
                      </button>
                    </>
                  )}
                  {order.installation.status === "scheduled" && (
                    <button type="button" onClick={() => handleCompleteInstallation(order)}>
                      Mark completed
                    </button>
                  )}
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
