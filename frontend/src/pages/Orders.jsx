import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { listOrdersRequest } from "../services/orderApi.js";
import { formatPrice } from "../utils/format.js";
import "./Orders.css";

export default function Orders() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    listOrdersRequest(token)
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(err.message));
  }, [token]);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container orders-page">
      <h1>Your Orders</h1>

      {error && <p className="orders-page__error">{error}</p>}

      {orders && orders.length === 0 && (
        <p>
          You haven't placed any orders yet. <Link to="/products">Browse products</Link>.
        </p>
      )}

      <ul className="orders-page__list">
        {orders?.map((order) => (
          <li key={order._id}>
            <Link to={`/orders/${order._id}`} className="order-row">
              <span className="order-row__id">#{order._id.slice(-8).toUpperCase()}</span>
              <span className="order-row__date">
                {new Date(order.createdAt).toLocaleDateString("en-IN")}
              </span>
              <span className="order-row__total">{formatPrice(order.total)}</span>
              <span className={`order-row__status order-row__status--${order.paymentStatus}`}>
                {order.paymentStatus}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
