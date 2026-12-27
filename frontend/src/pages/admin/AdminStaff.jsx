import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { fetchDeliveryStaffRequest, createDeliveryStaffRequest } from "../../services/adminApi.js";

const emptyForm = { name: "", email: "", mobile: "", password: "" };

export default function AdminStaff() {
  const { token } = useAuth();
  const [staff, setStaff] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);

  function load() {
    fetchDeliveryStaffRequest(token)
      .then(({ staff }) => setStaff(staff))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (token) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);
    try {
      await createDeliveryStaffRequest(form, token);
      setForm(emptyForm);
      setShowCreate(false);
      setSuccess(`Account created for ${form.name}. Give them their email and password to log in.`);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <section>
      {error && <p className="admin-section__error">{error}</p>}
      {success && <p className="admin-section__success">{success}</p>}
      <p style={{ color: "var(--color-text-muted)", marginBottom: "var(--space-3)" }}>
        Delivery-staff accounts are created here directly — they don't self-register, so there's no email/OTP
        verification step to wait on. Share the email and password you set with them so they can log in.
      </p>

      <button type="button" className="admin-create-toggle" onClick={() => setShowCreate((v) => !v)}>
        {showCreate ? "Cancel" : "+ Add delivery staff"}
      </button>

      {showCreate && (
        <form className="admin-form" onSubmit={handleCreate}>
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Mobile (10-digit)
            <input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
          </label>
          <label>
            Password (at least 8 characters)
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>
          <button type="submit" disabled={creating}>
            {creating ? "Creating…" : "Create account"}
          </button>
        </form>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr key={member._id}>
                <td>{member.name}</td>
                <td>{member.email}</td>
                <td>{member.mobile}</td>
                <td>{new Date(member.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {staff.length === 0 && <p>No delivery staff yet.</p>}
      </div>
    </section>
  );
}
