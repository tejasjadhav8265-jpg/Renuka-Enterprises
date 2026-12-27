import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { fetchAuditLogRequest } from "../../services/adminApi.js";

export default function AdminAuditLog() {
  const { token } = useAuth();
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetchAuditLogRequest(token)
      .then(({ entries }) => setEntries(entries))
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <section>
      {error && <p className="admin-section__error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>When</th>
              <th>Admin</th>
              <th>Action</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry._id}>
                <td>{new Date(entry.createdAt).toLocaleString()}</td>
                <td>{entry.actor?.name || "Unknown"}</td>
                <td>{entry.action}</td>
                <td>
                  <code style={{ fontSize: "var(--font-size-sm)" }}>{JSON.stringify(entry.details)}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {entries.length === 0 && <p>No admin actions logged yet.</p>}
      </div>
    </section>
  );
}
