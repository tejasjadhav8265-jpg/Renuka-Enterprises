import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { fetchCustomersRequest } from "../../services/adminApi.js";
import { formatPrice } from "../../utils/format.js";

export default function AdminCustomers() {
  const { token } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetchCustomersRequest(token)
      .then(({ customers }) => setCustomers(customers))
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <section>
      {error && <p className="admin-section__error">{error}</p>}

      <div className="admin-stat-row">
        <div className="admin-stat">
          <span className="admin-stat__label">Customers</span>
          <span className="admin-stat__value">{customers.length}</span>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>Orders</th>
              <th>Total spent</th>
              <th>Account</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer._id}>
                <td>{customer.name}</td>
                <td>
                  {customer.email}
                  {customer.mobile && (
                    <>
                      <br />
                      <span style={{ color: "var(--color-text-muted)" }}>{customer.mobile}</span>
                    </>
                  )}
                </td>
                <td>{customer.orderCount}</td>
                <td>{formatPrice(customer.totalSpent)}</td>
                <td>{customer.active ? "Active" : "Not verified"}</td>
                <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {customers.length === 0 && <p>No customers yet.</p>}
      </div>
    </section>
  );
}
